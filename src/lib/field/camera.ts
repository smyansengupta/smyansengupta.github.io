import type { Peak } from "@/data/projects";

/**
 * Camera state for the field scene: L's spherical coordinates around a target.
 * Convention: th = azimuth around +y (th=0 puts the camera on +z looking toward -z),
 * ph = elevation above the horizontal (ph=0 is level, PI/2 is straight down).
 */
export type CamState = { th: number; ph: number; r: number; tx: number; ty: number; tz: number };

export const FOV = 38;
export const HERO_CAM: CamState = { th: 0, ph: 0, r: 12, tx: 0, ty: 3, tz: 0 };
/**
 * Landed-terrain framing at the end of the fall (ph is elevation, so 0.62 rad ~ 35 deg above level).
 * ty/r keep the tallest peaks below the #projects heading row, so every peak keeps its pin.
 */
export const OVERVIEW_CAM: CamState = { th: 0.55, ph: 0.62, r: 16, tx: 0, ty: 1.5, tz: 0 };

export function camPosition(c: CamState): [number, number, number] {
  const cp = Math.cos(c.ph);
  return [
    c.tx + c.r * cp * Math.sin(c.th),
    c.ty + c.r * Math.sin(c.ph),
    c.tz + c.r * cp * Math.cos(c.th),
  ];
}

/** Unproject a screen px point onto world plane z=0 through the (level, th=0) hero camera. */
export function heroUnproject(
  px: number,
  py: number,
  w: number,
  h: number,
  cam: CamState = HERO_CAM,
  fov: number = FOV,
): [number, number] {
  const dist = cam.tz + cam.r;
  const halfH = dist * Math.tan(((fov / 2) * Math.PI) / 180);
  const nx = (px / w) * 2 - 1;
  const ny = 1 - (py / h) * 2;
  return [cam.tx + nx * halfH * (w / h), cam.ty + ny * halfH];
}

/** Framing for a focused project peak: target on its summit (screen centre before any view shift), closer and higher; th kept. */
export function focusCam(peak: Peak, current: CamState): CamState {
  return { th: current.th, ph: 0.79, r: 8.5, tx: peak.x, ty: peak.a, tz: peak.z };
}
