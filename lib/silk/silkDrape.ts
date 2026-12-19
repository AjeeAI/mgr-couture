/**
 * Draped silk, drawn with WebGL2. The folds are a height field lit like satin:
 * highlights run along each fold, with navy threads one way and gold the other.
 * A small ripple simulation lets a cursor or finger push the cloth around.
 */

// Ripple points, shared out to suit the screen so ripples stay round on a tall phone
const GRID_POINTS = 12_800;
const STEP_MS = 1000 / 60;

// A gust is a soft band of wind that crosses the cloth from left to right
const GUST_STEPS = 190;
const GUST_WIDTH = 0.17;
const GUST_PUSH = 0.0026;

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec2 uSize;      // canvas size in pixels
uniform float uPhase;    // how far the sway has travelled
uniform sampler2D uWave; // ripple heights
out vec4 outColor;

const vec3 NAVY = vec3(0.020, 0.048, 0.110);
const vec3 BLUE = vec3(0.30, 0.43, 0.62);
const vec3 GOLD = vec3(0.95, 0.68, 0.26);

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

// The cloth hangs from beyond the top right corner and falls open towards the
// floor, so every fold leans the same way, more so on the left
float along(vec2 uv) {
  float lean = smoothstep(-0.3, 1.25, uv.y);
  float from = mix(-0.15, -0.95, lean) + 0.012 * sin(uv.y * 4.0 - uPhase);
  return (uv.x - from) / (1.45 - from);
}

// One fold per unit: broad round crest, narrower soft valley, leaning to one side
float fold(float x, float softness) {
  x += 0.07 * sin(6.28318 * x);
  float s = sin(3.14159 * x);
  return sqrt(s * s + softness);
}

// Slow drift between 0 and 1 that never repeats visibly
float drift(float a, float b) {
  return 0.5 + 0.25 * sin(a * 1.31 + b * 1.7 + 0.6) + 0.25 * sin(a * 0.73 - b * 2.3 + 2.1);
}

float heightAt(vec2 uv) {
  float s = along(uv);
  float wave = texture(uWave, uv).r;

  // Same fold width whatever the shape of the screen
  float folds = 9.0 * clamp(uSize.x / uSize.y, 0.5, 2.6);
  float t = s * folds;
  // Uneven spacing with gentle slopes: steeper ones open a gap between two folds.
  // Neighbours share the same curve, as they do in one piece of cloth.
  float q = t + wave * 0.35
          + 0.26 * sin(t * 0.61 + uv.y * 0.9 + 0.10 * uPhase)
          + 0.15 * sin(t * 1.43 - uv.y * 1.3 + 2.0)
          + 0.10 * sin(uv.y * 2.6 - uPhase + t * 0.25);

  // Folds swell and fade along their length, so some melt into the next
  float body = mix(0.66, 1.0, drift(t * 1.9, uv.y * 1.5));
  float big = fold(q, 0.09) * body;
  // Fine creases, tight where the cloth is gathered and smoothed out lower down
  float creases = fold(q * 2.0 + 0.35 + 0.5 * sin(t * 0.9 + uv.y * 2.2), 0.16)
                * 0.26 * drift(t * 1.1 + 4.0, uv.y * 2.4) * mix(1.15, 0.45, uv.y);
  // Wide, shallow billows under everything
  float billow = 0.15 * sin(t * 0.47 - uv.y * 2.1 + 1.0) + 0.10 * sin(t * 0.9 + uv.y * 4.3);
  return big * mix(0.75, 1.1, uv.y) + creases + billow + 0.30 + wave * 0.5;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  vec2 uv = px / uSize;
  float unit = uSize.y / 800.0;

  float eps = 1.5 * unit;
  float h = heightAt(uv);
  float hx = heightAt((px + vec2(eps, 0.0)) / uSize);
  float hy = heightAt((px + vec2(0.0, eps)) / uSize);
  float relief = 46.0 * unit;
  vec3 n = normalize(vec3(-(hx - h) / eps * relief, (hy - h) / eps * relief, 1.0));

  vec3 light = normalize(vec3(-0.55, 0.50, 0.68));
  vec3 fill = normalize(vec3(0.75, 0.10, 0.55));
  vec3 view = vec3(0.0, 0.0, 1.0);
  vec3 warpDir = normalize(vec3(0.10, 1.0, 0.0) - n * dot(vec3(0.10, 1.0, 0.0), n));
  vec3 across = cross(n, warpDir);

  // Silk: long slubs in the thread, finer than the folds
  float slub = noise(vec2(px.x * 0.05, px.y * 0.9) / unit) - 0.5;
  float thread = noise(vec2(px.x * 0.9, px.y * 0.06) / unit) - 0.5;

  vec3 hv = normalize(light + view);
  float hn = max(dot(hv, n), 0.05);
  float a = dot(hv, warpDir) / 0.62, b = dot(hv, across) / 0.21;
  float satin = exp(-(a * a + b * b) / (hn * hn));
  // The bright line where a fold turns straight to the light
  float gleam = satin * exp(-b * b * 3.5 / (hn * hn));
  vec3 hf = normalize(fill + view);
  float hfn = max(dot(hf, n), 0.05);
  a = dot(hf, warpDir) / 0.70; b = dot(hf, across) / 0.26;
  float rim = exp(-(a * a + b * b) / (hfn * hfn));

  float diffuse = max(dot(n, light) * 0.75 + 0.25, 0.0);
  float valley = smoothstep(0.25, 1.15, h);
  float grazing = pow(1.0 - n.z, 1.6);

  // Gold thread catches the light in some places and not others
  float t = along(uv) * 14.0;
  float gilt = mix(0.40, 1.0, drift(t * 0.8 + 1.5, uv.y * 1.6));

  vec3 color = NAVY * (0.35 + 1.5 * diffuse);
  color += BLUE * (satin * 0.36 + gleam * 0.26) * (1.0 + 0.22 * slub + 0.22 * thread);
  color += GOLD * rim * 0.30 * gilt * (1.0 + 0.25 * slub + 0.20 * thread);
  color += GOLD * grazing * 0.10;
  color *= mix(0.30, 1.0, valley);

  color += (hash(px) - 0.5) / 255.0; // hides banding in the dark tones
  color = clamp(color, 0.0, 1.0);

  outColor = vec4(color, 1.0);
}`;

export interface SilkDrape {
  resize(width: number, height: number): void;
  /** Pushes the cloth at a point (0..1 across the canvas) with the pointer's or finger's movement. */
  brush(x: number, y: number, strength: number): void;
  /** Lets a light breeze through. 0..1. */
  stir(amount: number): void;
  /** Sends one gust of wind across the cloth. 0..1. */
  gust(strength: number): void;
  /** Advances by `ms` and draws. Returns false once the cloth is at rest. */
  frame(ms: number): boolean;
  dispose(): void;
}

export function createSilkDrape(canvas: HTMLCanvasElement): SilkDrape | null {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return null;

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram()!;
  const shaders = [compile(gl.VERTEX_SHADER, VERTEX), compile(gl.FRAGMENT_SHADER, FRAGMENT)];
  shaders.forEach((shader) => gl.attachShader(program, shader));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("Silk could not be drawn:", shaders.map((s) => gl.getShaderInfoLog(s)).join(" "));
    return null;
  }
  shaders.forEach((shader) => gl.deleteShader(shader));
  gl.useProgram(program);

  const uSize = gl.getUniformLocation(program, "uSize");
  const uPhase = gl.getUniformLocation(program, "uPhase");
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  let texture: WebGLTexture | null = null;
  let gridW = 0;
  let gridH = 0;
  let height = new Float32Array(0);
  let speed = new Float32Array(0);

  const setGrid = (aspect: number) => {
    const w = Math.round(Math.min(200, Math.max(64, Math.sqrt(GRID_POINTS * aspect))));
    if (w === gridW) return;
    gridW = w;
    gridH = Math.round(GRID_POINTS / w);
    height = new Float32Array(gridW * gridH);
    speed = new Float32Array(gridW * gridH);
    gl.deleteTexture(texture);
    texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R16F, gridW, gridH);
    for (const [key, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ]) gl.texParameteri(gl.TEXTURE_2D, key, value);
  };
  let phase = 0;
  let sway = 0;
  let pending = 0;
  let gustStep = GUST_STEPS;
  let gustStrength = 0;
  let gustShape = 0;

  const blow = () => {
    const front = -0.4 + (1.8 * gustStep++) / GUST_STEPS;
    for (let y = 1; y < gridH; y++) {
      const v = y / gridH;
      // Leans and billows, and pushes hardest where the cloth hangs free
      const lean = front - 0.22 * v + 0.07 * Math.sin(v * 5 + gustShape);
      const push = gustStrength * GUST_PUSH * (0.25 + 0.75 * v) * (1 + 0.45 * Math.sin(v * 8 - gustStep * 0.07 + gustShape));
      for (let x = 0; x < gridW; x++) {
        const d = (x / gridW - lean) / GUST_WIDTH;
        if (d > -2.5 && d < 2.5) speed[y * gridW + x] -= push * Math.exp(-d * d);
      }
    }
  };

  // Damped wave equation; the top row is held still, as if pinned to a rail.
  const step = () => {
    let peak = 0;
    if (gustStep < GUST_STEPS) blow();
    for (let y = 1; y < gridH; y++) {
      const below = y < gridH - 1 ? gridW : 0;
      for (let x = 0; x < gridW; x++) {
        const i = y * gridW + x;
        const left = x > 0 ? height[i - 1] : height[i];
        const right = x < gridW - 1 ? height[i + 1] : height[i];
        const pull = (left + right + height[i - gridW] + height[i + below]) * 0.25 - height[i];
        speed[i] = (speed[i] + pull * 0.42 - height[i] * 0.0025) * 0.968;
      }
    }
    for (let i = gridW; i < height.length; i++) {
      height[i] += speed[i];
      peak = Math.max(peak, Math.abs(height[i]), Math.abs(speed[i]) * 8);
    }
    sway *= 0.988;
    phase += 0.030 * sway;
    return peak;
  };

  return {
    resize(width, heightPx) {
      canvas.width = width;
      canvas.height = heightPx;
      gl.viewport(0, 0, width, heightPx);
      setGrid(width / heightPx);
    },
    brush(x, y, strength) {
      const cx = x * gridW;
      const cy = y * gridH;
      const reach = 14;
      for (let gy = Math.max(1, Math.floor(cy - reach)); gy < Math.min(gridH, cy + reach); gy++) {
        for (let gx = Math.max(0, Math.floor(cx - reach)); gx < Math.min(gridW, cx + reach); gx++) {
          const d = (gx - cx) ** 2 + (gy - cy) ** 2;
          speed[gy * gridW + gx] -= strength * Math.exp(-d / 38);
        }
      }
    },
    stir(amount) {
      sway = Math.min(1, sway + amount);
    },
    gust(strength) {
      gustStep = 0;
      gustStrength = strength;
      gustShape = Math.random() * 6.28;
    },
    frame(ms) {
      pending = Math.min(pending + ms, STEP_MS * 4);
      let peak = 1;
      while (pending >= STEP_MS) {
        peak = step();
        pending -= STEP_MS;
      }
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gridW, gridH, gl.RED, gl.FLOAT, height);
      gl.uniform2f(uSize, canvas.width, canvas.height);
      gl.uniform1f(uPhase, phase);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return peak > 0.004 || sway > 0.015 || gustStep < GUST_STEPS;
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    },
  };
}
