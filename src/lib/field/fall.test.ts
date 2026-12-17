import { describe, it, expect } from "vitest";
import { gsap } from "gsap";
import { HERO_CAM, OVERVIEW_CAM, type CamState } from "./camera";
import { addFallTweens } from "./fall";

function setup() {
  const t = {
    uFall: { value: -1 },
    uLand: { value: -1 },
    cam: { ...HERO_CAM, th: 9 } as CamState,
    // Plain objects: gsap tweens the prop itself (CSSPlugin maps it on DOM).
    heroText: { opacity: 0.5 },
    heroLinks: { autoAlpha: 0.5 },
  };
  const tl = addFallTweens(gsap.timeline({ paused: true }), t);
  return { t, tl };
}

describe("addFallTweens", () => {
  it("spans exactly one unit so timeline progress is fall progress", () => {
    expect(setup().tl.duration()).toBeCloseTo(1);
  });
  it("starts at the hero framing", () => {
    const { t, tl } = setup();
    tl.progress(0.5).progress(0);
    expect(t.uFall.value).toBe(0);
    expect(t.uLand.value).toBe(0);
    expect(t.heroText.opacity).toBe(1);
    expect(t.heroLinks.autoAlpha).toBe(1);
    expect(t.cam).toMatchObject(HERO_CAM);
  });
  it("hits the segment breakpoints", () => {
    const { t, tl } = setup();
    tl.progress(0.15);
    expect(t.heroText.opacity).toBeCloseTo(0);
    expect(t.heroLinks.autoAlpha).toBeCloseTo(0);
    tl.progress(0.375);
    expect(t.uFall.value).toBeCloseTo(0.5);
    expect(t.uLand.value).toBe(0);
    tl.progress(0.675);
    expect(t.uLand.value).toBeCloseTo(0.5);
    tl.progress(0.75);
    expect(t.uFall.value).toBeCloseTo(1);
  });
  it("ends at the overview framing", () => {
    const { t, tl } = setup();
    tl.progress(1);
    expect(t.uFall.value).toBe(1);
    expect(t.uLand.value).toBe(1);
    for (const k of Object.keys(OVERVIEW_CAM) as (keyof CamState)[]) {
      expect(t.cam[k]).toBeCloseTo(OVERVIEW_CAM[k]);
    }
  });
  it("is a pure function of progress (scrubbing back and forth agrees)", () => {
    const { t, tl } = setup();
    tl.progress(0.6);
    const a = { f: t.uFall.value, l: t.uLand.value, ph: t.cam.ph };
    tl.progress(1).progress(0.1).progress(0.6);
    expect(t.uFall.value).toBeCloseTo(a.f);
    expect(t.uLand.value).toBeCloseTo(a.l);
    expect(t.cam.ph).toBeCloseTo(a.ph);
  });
  it("fades the hero text by opacity only (never visibility), so it stays in the a11y tree", () => {
    const { t, tl } = setup();
    tl.progress(1);
    expect(t.heroText.opacity).toBe(0);
    expect(t.heroText).not.toHaveProperty("autoAlpha");
    expect(t.heroText).not.toHaveProperty("visibility");
    expect(t.heroLinks.autoAlpha).toBe(0);
  });
});
