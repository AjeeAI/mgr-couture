export interface ClothPoint {
  x: number;
  y: number;
  oldX: number;
  oldY: number;
  restX: number;
  restY: number;
  pinned: boolean;
}

export interface ClothConstraint {
  a: number;
  b: number;
  restLength: number;
}

export interface SilkPhysicsConfig {
  /** Constraint relaxation compliance (0..1). Higher feels crisper; lower feels softer. */
  stiffness: number;
  /** Gentle spring attraction back toward rest grid so silk settles cleanly when idle. */
  restReturnStrength: number;
  /** Per-frame velocity retention (~0.94-0.97) for silk-like ripple decay. */
  damping: number;
  /** Radial influence distance (px) around the cursor. */
  pullRadius: number;
  /** Multiplier converting clamped pointer velocity into fabric impulse. */
  pullStrength: number;
  /** Maximum pointer and node velocity (px/frame) to prevent mesh tearing or inversion. */
  maxVelocity: number;
  /** Maximum radial offset (px) from rest position (further capped by cell size). */
  maxNodeDisplacement: number;
  /** Number of constraint solver passes per frame (3-4 recommended). */
  constraintIterations: number;
}

export const DEFAULT_SILK_PHYSICS_CONFIG: SilkPhysicsConfig = {
  stiffness: 0.52,
  restReturnStrength: 0.016,
  damping: 0.962,
  pullRadius: 220,
  pullStrength: 1.15,
  maxVelocity: 28,
  maxNodeDisplacement: 40,
  constraintIterations: 3,
};

export interface ClothMesh {
  cols: number;
  rows: number;
  width: number;
  height: number;
  cellWidth: number;
  cellHeight: number;
  maxDisplacement: number;
  points: ClothPoint[];
  constraints: ClothConstraint[];
  config: SilkPhysicsConfig;
}

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

/**
 * Computes practical capped grid dimensions (20x14 up to 28x18) based on container size.
 */
export function computeGridDimensions(width: number, height: number): { cols: number; rows: number } {
  const cols = clamp(Math.round(width / 54), 20, 28);
  const rows = clamp(Math.round(height / 54), 14, 18);
  return { cols, rows };
}

/**
 * Creates a 2D Verlet cloth mesh fitted to the hero container with perimeter anchors.
 */
export function createClothMesh(
  width: number,
  height: number,
  config: SilkPhysicsConfig = DEFAULT_SILK_PHYSICS_CONFIG
): ClothMesh {
  const safeWidth = Math.max(width, 1);
  const safeHeight = Math.max(height, 1);
  const { cols, rows } = computeGridDimensions(safeWidth, safeHeight);

  const cellWidth = safeWidth / (cols - 1);
  const cellHeight = safeHeight / (rows - 1);

  // Capping displacement below 42% of cell dimensions prevents adjacent nodes from crossing.
  const maxDisplacement = Math.min(config.maxNodeDisplacement, cellWidth * 0.42, cellHeight * 0.42);

  const points: ClothPoint[] = new Array(cols * rows);
  const constraints: ClothConstraint[] = [];

  for (let r = 0; r < rows; r++) {
    const y = r * cellHeight;
    const isRowEdge = r === 0 || r === rows - 1;

    for (let c = 0; c < cols; c++) {
      const x = c * cellWidth;
      const isColEdge = c === 0 || c === cols - 1;
      const idx = r * cols + c;

      points[idx] = {
        x,
        y,
        oldX: x,
        oldY: y,
        restX: x,
        restY: y,
        pinned: isRowEdge || isColEdge,
      };

      if (c < cols - 1) {
        constraints.push({
          a: idx,
          b: idx + 1,
          restLength: cellWidth,
        });
      }

      if (r < rows - 1) {
        constraints.push({
          a: idx,
          b: idx + cols,
          restLength: cellHeight,
        });
      }
    }
  }

  return {
    cols,
    rows,
    width: safeWidth,
    height: safeHeight,
    cellWidth,
    cellHeight,
    maxDisplacement,
    points,
    constraints,
    config,
  };
}

/**
 * Applies a smooth Gaussian radial pull along the clamped pointer movement vector.
 */
export function applyPointerPull(
  mesh: ClothMesh,
  pointerX: number,
  pointerY: number,
  rawVx: number,
  rawVy: number
): void {
  const { points, config } = mesh;
  const speed = Math.hypot(rawVx, rawVy);
  if (speed < 0.05) return;

  const clampedSpeed = Math.min(speed, config.maxVelocity);
  const scale = clampedSpeed / speed;
  const vx = rawVx * scale;
  const vy = rawVy * scale;

  const radius = config.pullRadius;
  const radiusSq = radius * radius;
  const twoSigmaSq = 2 * (radius * 0.44) * (radius * 0.44);

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (p.pinned) continue;

    const dx = p.x - pointerX;
    const dy = p.y - pointerY;
    const distSq = dx * dx + dy * dy;

    if (distSq > radiusSq) continue;

    const weight = Math.exp(-distSq / twoSigmaSq) * config.pullStrength;
    p.oldX -= vx * weight;
    p.oldY -= vy * weight;
  }
}

/**
 * Applies a one-time gentle breeze impulse across the mesh on mount so the silk
 * visually settles into place, then rests cleanly until pointer interaction.
 */
export function applySilkBreeze(mesh: ClothMesh): void {
  const { cols, rows, points } = mesh;
  for (let r = 1; r < rows - 1; r++) {
    const rowPhase = (r / Math.max(rows - 1, 1)) * Math.PI * 2;
    for (let c = 1; c < cols - 1; c++) {
      const p = points[r * cols + c];
      const colPhase = (c / Math.max(cols - 1, 1)) * Math.PI * 2;
      const wave = Math.sin(colPhase * 1.5 + rowPhase * 0.8);
      p.oldX -= wave * 4.5;
      p.oldY -= Math.cos(colPhase + rowPhase) * 3.2;
    }
  }
}

/**
 * Advances Verlet integration, clamps displacement, and relaxes distance constraints.
 */
export function stepClothMesh(mesh: ClothMesh, dtScale: number = 1): void {
  const { points, constraints, config, maxDisplacement } = mesh;
  const clampedDt = clamp(dtScale, 0.5, 1.5);
  const { damping, restReturnStrength, maxVelocity, stiffness, constraintIterations } = config;

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (p.pinned) continue;

    const vx = clamp((p.x - p.oldX) * damping, -maxVelocity, maxVelocity);
    const vy = clamp((p.y - p.oldY) * damping, -maxVelocity, maxVelocity);

    p.oldX = p.x;
    p.oldY = p.y;

    p.x += vx + (p.restX - p.x) * restReturnStrength * clampedDt;
    p.y += vy + (p.restY - p.y) * restReturnStrength * clampedDt;

    clampNodeToRestRadius(p, maxDisplacement);
  }

  for (let iter = 0; iter < constraintIterations; iter++) {
    for (let i = 0; i < constraints.length; i++) {
      const c = constraints[i];
      const pa = points[c.a];
      const pb = points[c.b];

      const dx = pb.x - pa.x;
      const dy = pb.y - pa.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 1e-4) continue;

      const correction = ((c.restLength - dist) / dist) * stiffness;
      const offsetX = dx * correction;
      const offsetY = dy * correction;

      if (!pa.pinned && !pb.pinned) {
        pa.x -= offsetX * 0.5;
        pa.y -= offsetY * 0.5;
        pb.x += offsetX * 0.5;
        pb.y += offsetY * 0.5;
      } else if (!pa.pinned) {
        pa.x -= offsetX;
        pa.y -= offsetY;
      } else if (!pb.pinned) {
        pb.x += offsetX;
        pb.y += offsetY;
      }
    }
  }

  // Final radial displacement guard after relaxation to ensure non-inverted quads.
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (!p.pinned) {
      clampNodeToRestRadius(p, maxDisplacement);
    }
  }
}

function clampNodeToRestRadius(p: ClothPoint, maxDisplacement: number): void {
  const dx = p.x - p.restX;
  const dy = p.y - p.restY;
  const distSq = dx * dx + dy * dy;
  const maxSq = maxDisplacement * maxDisplacement;

  if (distSq > maxSq && distSq > 0) {
    const scale = maxDisplacement / Math.sqrt(distSq);
    p.x = p.restX + dx * scale;
    p.y = p.restY + dy * scale;
  }
}

/** True once the cloth has visibly come to rest, so drawing can stop. */
export function isClothSettled(mesh: ClothMesh): boolean {
  return mesh.points.every(
    (p) =>
      Math.abs(p.x - p.restX) < 0.15 &&
      Math.abs(p.y - p.restY) < 0.15 &&
      Math.abs(p.x - p.oldX) < 0.05 &&
      Math.abs(p.y - p.oldY) < 0.05
  );
}
