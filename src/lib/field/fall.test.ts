import { describe, it, expect } from "vitest";
import { HERO_CAM, OVERVIEW_CAM } from "./camera";
import { fallStateAt, segmentProgress } from "./fall";

describe("OVERVIEW_CAM", () => {
  it("uses elevation ph 0.62 and the landed framing", () => {
    expect(OVERVIEW_CAM).toEqual({ th: 0.55, ph: 0.62, r: 15, tx: 0, ty: 0.4, tz: 0 });
  });
});

describe("segmentProgress", () => {
  it("clamps outside the segment and is linear inside", () => {
    expect(segmentProgress(-1, [0.45, 0.9])).toBe(0);
    expect(segmentProgress(0.45, [0.45, 0.9])).toBe(0);
    expect(segmentProgress(0.675, [0.45, 0.9])).toBeCloseTo(0.5);
    expect(segmentProgress(0.95, [0.45, 0.9])).toBe(1);
  });
});

describe("fallStateAt", () => {
  it("starts at the hero framing", () => {
    const s = fallStateAt(0);
    expect(s).toMatchObject({ uFall: 0, uLand: 0, heroOpacity: 1 });
    expect(s.cam).toEqual(HERO_CAM);
  });
  it("hero is gone by 0.15, particles are down by 0.75, land by 0.9", () => {
    expect(fallStateAt(0.15).heroOpacity).toBe(0);
    expect(fallStateAt(0.75).uFall).toBe(1);
    expect(fallStateAt(0.75).uLand).toBeCloseTo(2 / 3);
    expect(fallStateAt(0.9).uLand).toBe(1);
  });
  it("ends at the overview framing", () => {
    const { cam } = fallStateAt(1);
    for (const k of Object.keys(OVERVIEW_CAM) as (keyof typeof OVERVIEW_CAM)[]) {
      expect(cam[k]).toBeCloseTo(OVERVIEW_CAM[k]);
    }
  });
  it("is a pure function of progress", () => {
    expect(fallStateAt(0.4)).toEqual(fallStateAt(0.4));
  });
});
