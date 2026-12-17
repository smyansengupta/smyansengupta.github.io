import { describe, expect, it } from "vitest";
import * as shadersModule from "./shaders";
import { POINTS_FRAG, TERRAIN_FRAG } from "./shaders";

describe("field shaders", () => {
  it("terrain frag takes the hill tint as a uniform", () => {
    expect(TERRAIN_FRAG).toContain("uniform vec3 uRise;");
    expect(TERRAIN_FRAG).not.toMatch(/vec3\(\s*0\.\d/);
  });
  it("terrain frag mirrors ink weights in dark and leaves light untouched", () => {
    expect(TERRAIN_FRAG).toContain("float inkW(float t)");
    expect(TERRAIN_FRAG).toContain("if (a <= b) return t;");
    expect(TERRAIN_FRAG).toContain("inkW(fade * uLand * (1.0 - uDim))");
  });
  it("points frag scales alpha by uPointAlpha", () => {
    expect(POINTS_FRAG).toContain("uniform float uPointAlpha;");
    expect(POINTS_FRAG).toContain("uPointAlpha *");
  });
  it("shaders.ts no longer exports colors", () => {
    expect("PAPER" in shadersModule).toBe(false);
  });
});
