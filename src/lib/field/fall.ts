import { HERO_CAM, OVERVIEW_CAM, type CamState } from "./camera";

/** Where each part of the fall sits on the #fall timeline (0..1 of its scroll progress). */
export const FALL_SEGMENTS = {
  fall: [0, 0.75],
  land: [0.45, 0.9],
  cam: [0, 1],
  hero: [0, 0.15],
} as const satisfies Record<string, readonly [number, number]>;

/** Camera ease on the timeline; matches gsap's "sine.inOut". */
export const CAM_EASE = "sine.inOut";
const sineInOut = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);

export function segmentProgress(p: number, [a, b]: readonly [number, number]): number {
  return Math.min(1, Math.max(0, (p - a) / (b - a)));
}

export type FallState = { uFall: number; uLand: number; heroOpacity: number; cam: CamState };

/** Pure reference for what the scrubbed #fall timeline shows at progress p. */
export function fallStateAt(p: number): FallState {
  const k = sineInOut(segmentProgress(p, FALL_SEGMENTS.cam));
  const cam = {} as CamState;
  for (const key of Object.keys(HERO_CAM) as (keyof CamState)[]) {
    cam[key] = HERO_CAM[key] + (OVERVIEW_CAM[key] - HERO_CAM[key]) * k;
  }
  return {
    uFall: segmentProgress(p, FALL_SEGMENTS.fall),
    uLand: segmentProgress(p, FALL_SEGMENTS.land),
    heroOpacity: 1 - segmentProgress(p, FALL_SEGMENTS.hero),
    cam,
  };
}
