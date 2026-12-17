import type { gsap } from "gsap";
import { HERO_CAM, OVERVIEW_CAM, type CamState } from "./camera";

/** Where each part of the fall sits on the fall timeline (fractions of its scroll progress). */
export const FALL_SEGMENTS = {
  fall: [0, 0.75],
  land: [0.45, 0.9],
  cam: [0, 1],
  hero: [0, 0.15],
} as const satisfies Record<string, readonly [number, number]>;

type Val = { value: number };
/**
 * heroText fades by opacity only, so the lede stays in the accessibility tree; heroLinks fade by
 * autoAlpha (visibility:hidden at 0) so faded links can't be clicked or tabbed to. The h1 is in
 * neither: it must stay exposed at every scroll position.
 */
export type FallTargets = {
  uFall: Val;
  uLand: Val;
  cam: CamState;
  heroText?: object | null;
  heroLinks?: object | null;
};

const span = ([a, b]: readonly [number, number]) => ({ at: a, duration: b - a });

/**
 * Adds the fall's tweens to a timeline of total duration 1, so timeline progress equals
 * the fraction through the fall. Every value is a pure function of that progress.
 */
type Timeline = ReturnType<typeof gsap.timeline>;

export function addFallTweens(tl: Timeline, t: FallTargets): Timeline {
  const f = span(FALL_SEGMENTS.fall);
  const l = span(FALL_SEGMENTS.land);
  const c = span(FALL_SEGMENTS.cam);
  const h = span(FALL_SEGMENTS.hero);
  tl.fromTo(t.uFall, { value: 0 }, { value: 1, duration: f.duration, ease: "none" }, f.at)
    .fromTo(t.uLand, { value: 0 }, { value: 1, duration: l.duration, ease: "none" }, l.at)
    .fromTo(t.cam, { ...HERO_CAM }, { ...OVERVIEW_CAM, duration: c.duration, ease: "sine.inOut" }, c.at);
  const fade = { duration: h.duration, ease: "none" };
  if (t.heroText) tl.fromTo(t.heroText, { opacity: 1 }, { opacity: 0, ...fade }, h.at);
  if (t.heroLinks) tl.fromTo(t.heroLinks, { autoAlpha: 1 }, { autoAlpha: 0, ...fade }, h.at);
  return tl;
}
