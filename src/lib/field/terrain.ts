import type { Peak } from "@/data/projects";

export const MAX_PEAKS = 8;

/** Shared wave coefficients: used by both heightAt and TERRAIN_GLSL. */
export const WAVE = {
  a1: { amp: 0.16, fx: 0.9, ft: 0.35, fz: 0.8, gt: 0.28 },
  a2: { amp: 0.07, fx: 2.1, fz: 1.7, ft: 0.5 },
} as const;

/** Format a number as a GLSL float literal (always has a decimal point). */
const f = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));

/** Terrain height at (x, z) and time t, excluding the cursor bump. */
export function heightAt(x: number, z: number, peaks: Peak[], t = 0): number {
  let h = 0;
  for (const p of peaks.slice(0, MAX_PEAKS)) {
    const dx = x - p.x;
    const dz = z - p.z;
    h += p.a * Math.exp(-(dx * dx + dz * dz) / (2 * p.g * p.g));
  }
  const { a1, a2 } = WAVE;
  h +=
    a1.amp * Math.sin(x * a1.fx + t * a1.ft) * Math.sin(z * a1.fz - t * a1.gt) +
    a2.amp * Math.sin(x * a2.fx + z * a2.fz + t * a2.ft);
  return h;
}

const { a1, a2 } = WAVE;

export const TERRAIN_GLSL = /* glsl */ `
uniform vec4 uPeaks[${MAX_PEAKS}];
uniform float uTime;
float H(vec2 p) {
  float h = 0.0;
  for (int i = 0; i < ${MAX_PEAKS}; i++) {
    float w = uPeaks[i].w;
    if (w <= 0.0) continue;
    vec2 d = p - uPeaks[i].xy;
    h += uPeaks[i].z * exp(-dot(d, d) / (2.0 * w * w));
  }
  h += ${f(a1.amp)} * sin(p.x * ${f(a1.fx)} + uTime * ${f(a1.ft)}) * sin(p.y * ${f(a1.fz)} - uTime * ${f(a1.gt)})
     + ${f(a2.amp)} * sin(p.x * ${f(a2.fx)} + p.y * ${f(a2.fz)} + uTime * ${f(a2.ft)});
  return h;
}
`;
