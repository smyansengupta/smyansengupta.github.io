import { describe, expect, it } from "vitest";
import { BOSTON, BOUNDS, LAND_PATH, MAP_H, MAP_W, distanceMiles, formatCoords, project, unproject } from "./locator";

describe("locator projection", () => {
  it("maps the bounds to the viewBox corners", () => {
    expect(project([BOUNDS.latMax, BOUNDS.lonMin])).toEqual([0, 0]);
    const [x, y] = project([BOUNDS.latMin, BOUNDS.lonMax]);
    expect(x).toBeCloseTo(MAP_W, 6);
    expect(y).toBeCloseTo(MAP_H, 1);
  });

  it("round-trips through unproject", () => {
    const [lat, lon] = unproject(...project(BOSTON));
    expect(lat).toBeCloseTo(BOSTON[0], 9);
    expect(lon).toBeCloseTo(BOSTON[1], 9);
  });

  it("puts Boston inside the frame, west of centre", () => {
    const [x, y] = project(BOSTON);
    expect(x).toBeGreaterThan(0);
    expect(x).toBeLessThan(MAP_W / 2);
    expect(y).toBeGreaterThan(0);
    expect(y).toBeLessThan(MAP_H);
  });

  it("keeps every land vertex inside the frame", () => {
    const nums = LAND_PATH.match(/-?\d+(\.\d+)?/g)!.map(Number);
    for (let i = 0; i < nums.length; i += 2) {
      expect(nums[i]).toBeGreaterThanOrEqual(0);
      expect(nums[i]).toBeLessThanOrEqual(MAP_W + 0.05);
      expect(nums[i + 1]).toBeGreaterThanOrEqual(0);
      expect(nums[i + 1]).toBeLessThanOrEqual(MAP_H + 0.05);
    }
  });
});

describe("readout helpers", () => {
  it("formats hemispheres", () => {
    expect(formatCoords(BOSTON)).toBe("42.36° N  71.06° W");
  });

  it("measures Boston to Provincetown at about 50 miles as the crow flies", () => {
    expect(distanceMiles(BOSTON, [42.0584, -70.1786])).toBeGreaterThan(45);
    expect(distanceMiles(BOSTON, [42.0584, -70.1786])).toBeLessThan(55);
  });
});
