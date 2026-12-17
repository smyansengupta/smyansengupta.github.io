import { describe, expect, it } from "vitest";
import * as shadersModule from "./shaders";
import { POINTS_FRAG, TERRAIN_FRAG } from "./shaders";

describe("field shaders", () => {
  it("terrain frag takes the hill tint as a uniform", () => {
    expect(TERRAIN_FRAG).toContain("uniform vec3 uRise;");
    expect(TERRAIN_FRAG).not.toMatch(/vec3\(\s*0\.\d/);
  });
  it("points frag scales alpha by uPointAlpha", () => {
    expect(POINTS_FRAG).toContain("uniform float uPointAlpha;");
    expect(POINTS_FRAG).toContain("uPointAlpha *");
  });
  it("shaders.ts no longer exports colors", () => {
    expect("PAPER" in shadersModule).toBe(false);
  });
});
