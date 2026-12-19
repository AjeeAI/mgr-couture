import type { ClothMesh } from "./verletCloth";

export interface SilkPointerRenderState {
  x: number;
  y: number;
  /** Smoothly interpolated 0..1 intensity when pointer is active over the hero. */
  glow: number;
}

// Normalized top-left studio key light vector for silk fold shading.
const LIGHT_X = -0.62;
const LIGHT_Y = -0.78;

// Warm champagne highlight on raised folds, deep navy shadow in troughs.
const HIGHLIGHT = [244, 219, 138] as const;
const SHADOW = [6, 11, 28] as const;

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

// One pixel per cloth cell. Stretching it over the hero blends neighbouring
// cells, so folds read as soft light on fabric with no visible grid.
let shade: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; image: ImageData } | null = null;

function getShade(width: number, height: number) {
  if (shade && shade.canvas.width === width && shade.canvas.height === height) return shade;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  shade = { canvas, ctx, image: ctx.createImageData(width, height) };
  return shade;
}

/** Renders soft silk folds and a faint cursor sheen over the hero image. */
export function renderSilkMesh(
  ctx: CanvasRenderingContext2D,
  mesh: ClothMesh,
  pointer: SilkPointerRenderState
): void {
  const { cols, rows, width, height, points, cellWidth, cellHeight } = mesh;

  ctx.clearRect(0, 0, width, height);

  const target = getShade(cols - 1, rows - 1);
  if (!target) return;
  const { data } = target.image;

  const invCellW = 1 / Math.max(cellWidth, 1);
  const invCellH = 1 / Math.max(cellHeight, 1);
  const restArea = Math.max(cellWidth * cellHeight, 1);

  let out = 0;
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++, out += 4) {
      const i00 = r * cols + c;
      const p00 = points[i00];
      const p10 = points[i00 + 1];
      const p01 = points[i00 + cols];
      const p11 = points[i00 + cols + 1];

      // Average displacement of the cell's four corners
      const dispX = (p00.x - p00.restX + (p10.x - p10.restX) + (p01.x - p01.restX) + (p11.x - p11.restX)) * 0.25;
      const dispY = (p00.y - p00.restY + (p10.y - p10.restY) + (p01.y - p01.restY) + (p11.y - p11.restY)) * 0.25;

      // Stretch or squeeze relative to rest, from the cross product of the diagonals
      const area = Math.abs((p11.x - p00.x) * (p01.y - p10.y) - (p11.y - p00.y) * (p01.x - p10.x)) * 0.5;
      const areaDelta = (area - restArea) / restArea;

      const energy = clamp(Math.abs(areaDelta) * 5.2 + Math.hypot(dispX, dispY) * 0.08, 0, 1);

      // Surface tilt towards the light, from opposing edge vectors
      const tiltX = (p10.x - p00.x + p11.x - p01.x - 2 * cellWidth) * invCellW;
      const tiltY = (p01.y - p00.y + p11.y - p10.y - 2 * cellHeight) * invCellH;
      const shear = (p10.y - p00.y) * invCellH + (p01.x - p00.x) * invCellW;
      const light = clamp((tiltX * LIGHT_X + tiltY * LIGHT_Y) * 2.4 + shear * 0.95 + areaDelta * 2.8, -1, 1);

      const color = light >= 0 ? HIGHLIGHT : SHADOW;
      data[out] = color[0];
      data[out + 1] = color[1];
      data[out + 2] = color[2];
      // Fades to nothing as the light turns, so highlight and shadow meet without a seam
      data[out + 3] = 255 * energy * Math.abs(light) * (light >= 0 ? 0.3 : 0.42);
    }
  }

  target.ctx.putImageData(target.image, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(target.canvas, 0, 0, width, height);

  // Subtle sheen around the cursor
  if (pointer.glow > 0.01) {
    const radius = mesh.config.pullRadius * 1.15;
    const gradient = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, radius);
    gradient.addColorStop(0, `rgba(212, 175, 55, ${(0.12 * pointer.glow).toFixed(4)})`);
    gradient.addColorStop(1, "rgba(212, 175, 55, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(pointer.x - radius, pointer.y - radius, radius * 2, radius * 2);
  }
}
