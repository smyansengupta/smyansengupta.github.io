/** Particle attribute builders for the sampler-landscape scene. */

export const CLOUD_RADIUS = 7;
export const CLOUD_RADIUS_POWER = 0.6;
export const CLOUD_CENTER_Y = 3;
export const CLOUD_Y_SQUASH = 0.5;
export const CLOUD_Z_DEPTH = 3;

/** Fall stagger: each particle starts at seed * FALL_STAGGER and lasts FALL_SPAN of uFall. */
export const FALL_STAGGER = 0.35;
export const FALL_SPAN = 0.65;

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Random subsample of at most `max` points (copy when already under the cap). */
export function capPoints(
  pts: [number, number][],
  max: number,
  rand: () => number,
): [number, number][] {
  if (pts.length <= max) return pts.slice();
  const k = max / pts.length;
  const out = pts.filter(() => rand() < k);
  return out.length > max ? out.slice(0, max) : out;
}

/** Sample opaque pixels of two lines of text (browser only), as J's targets(). `stepOverride` sets the grid step in px (default max(3, round(fs/62))). */
export function sampleName(
  text: [string, string],
  w: number,
  h: number,
  font: string,
  stepOverride?: number,
): [number, number][] {
  // A hidden tab/pane can report a 0x0 viewport; getImageData(0x0) throws IndexSizeError.
  if (!(w > 0) || !(h > 0)) return [];
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const o = off.getContext("2d")!;
  const fs = parseFloat(/([\d.]+)px/.exec(font)?.[1] ?? "16");
  o.fillStyle = "#000";
  o.font = font;
  o.textAlign = "center";
  o.textBaseline = "middle";
  o.fillText(text[0], w / 2, h * 0.37);
  o.fillText(text[1], w / 2, h * 0.37 + fs * 0.88);
  const d = o.getImageData(0, 0, w, h).data;
  const step = stepOverride ?? Math.max(3, Math.round(fs / 62));
  const pts: [number, number][] = [];
  for (let y = 0; y < h; y += step)
    for (let x = 0; x < w; x += step)
      if (d[(y * w + x) * 4 + 3] > 128)
        pts.push([
          x + (Math.random() - 0.5) * step,
          y + (Math.random() - 0.5) * step,
        ]);
  return pts;
}

/** xz pairs uniform over a disk. */
export function groundPoints(
  n: number,
  radius: number,
  rand: () => number,
): Float32Array {
  const out = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2;
    const r = radius * Math.sqrt(rand());
    out[i * 2] = Math.cos(a) * r;
    out[i * 2 + 1] = Math.sin(a) * r;
  }
  return out;
}

/** xyz scattered cloud in world units. */
export function cloudPoints(n: number, rand: () => number): Float32Array {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2;
    const r = CLOUD_RADIUS * Math.pow(rand(), CLOUD_RADIUS_POWER);
    out[i * 3] = Math.cos(a) * r;
    out[i * 3 + 1] = CLOUD_CENTER_Y + Math.sin(a) * r * CLOUD_Y_SQUASH;
    out[i * 3 + 2] = (rand() - 0.5) * CLOUD_Z_DEPTH;
  }
  return out;
}

/** Mirrors the shader: clamp((uFall - seed*0.35)/0.65, 0, 1). */
export function fallProgress(uFall: number, seed: number): number {
  const v = (uFall - seed * FALL_STAGGER) / FALL_SPAN;
  return Math.min(1, Math.max(0, v));
}

/** Exactly n points: random subsample when over, repeat existing points when under. */
export function fitToCount(
  pts: [number, number][],
  n: number,
  rand: () => number,
): [number, number][] {
  if (pts.length === 0) return [];
  const out = capPoints(pts, n, rand);
  const base = out.length;
  for (let i = 0; out.length < n; i++) out.push(out[i % base]);
  return out;
}

/** Name font size in px for a w x h viewport (J's sizing). */
export function nameFontPx(w: number, h: number): number {
  return Math.min(Math.min(w - 80, 1200) / 4.4, h / 3.2);
}
