import { describe, expect, it } from "vitest";
import * as shadersModule from "./shaders";
import { POINTS_FRAG, TERRAIN_FRAG, inkW } from "./shaders";
import { PALETTES } from "@/lib/theme";

const light = (t: number) => inkW(t, PALETTES.light.ink, PALETTES.light.paper);
const dark = (t: number) => inkW(t, PALETTES.dark.ink, PALETTES.dark.paper);

describe("field shaders", () => {
  it("terrain frag takes the hill tint as a uniform", () => {
    expect(TERRAIN_FRAG).toContain("uniform vec3 uRise;");
    expect(TERRAIN_FRAG).not.toMatch(/vec3\(\s*0\.\d/);
  });
  it("terrain frag mirrors ink weights in dark and leaves light untouched", () => {
    expect(TERRAIN_FRAG).toContain("float inkW(float t)");
    expect(TERRAIN_FRAG).toContain("if (a <= b) return t;");
    // Light branch: the pre-dark-mode mixes, verbatim.
    expect(TERRAIN_FRAG).toContain(
      [
        "    col = mix(col, mix(uInk, uCoral, sel), minor * mix(0.28, 0.6, sel));",
        "    col = mix(col, mix(uInk, uCoral, sel), major * 0.85);",
        "    col = mix(uPaper, col, fade * uLand * (1.0 - uDim));",
      ].join("\n"),
    );
    // Dark branch: the weight x reveal product is mirrored once.
    expect(TERRAIN_FRAG).toContain("float wMinor = minor * mix(0.28, 0.6, sel) * r;");
    expect(TERRAIN_FRAG).toContain("mix(inkW(wMinor), wMinor, sel)");
    expect(TERRAIN_FRAG).not.toContain("inkW(fade");
  });
  it("points frag scales alpha by uPointAlpha", () => {
    expect(POINTS_FRAG).toContain("uniform float uPointAlpha;");
    expect(POINTS_FRAG).toContain("uPointAlpha *");
  });
  it("shaders.ts no longer exports colors", () => {
    expect("PAPER" in shadersModule).toBe(false);
  });
});

describe("inkW (TS port of the terrain frag's inkW)", () => {
  it("is the identity when ink is darker than paper (light palette)", () => {
    expect(light(0.3)).toBe(0.3);
  });
  it("maps the endpoints to themselves in dark", () => {
    expect(dark(0)).toBeCloseTo(0, 6);
    expect(dark(1)).toBeCloseTo(1, 6);
  });
  it("is monotonic in dark", () => {
    let prev = -Infinity;
    for (let i = 0; i <= 100; i++) {
      const v = dark(i / 100);
      expect(v).toBeGreaterThanOrEqual(prev);
      prev = v;
    }
  });
  it("mirrors light's minor and major line weights in dark", () => {
    expect(Math.abs(dark(0.28) - 0.049)).toBeLessThan(0.005);
    expect(Math.abs(dark(0.85) - 0.465)).toBeLessThan(0.005);
  });
  it("mirrors the composite weight w·r once under half reveal", () => {
    expect(Math.abs(dark(0.28 * 0.5) - 0.019)).toBeLessThan(0.003);
  });
});
