import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { PALETTES, contrast, mixHex, resolveTheme } from "./theme";

describe("resolveTheme", () => {
  it("honours a stored choice", () => {
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("light", true)).toBe("light");
  });
  it("falls back to the system for missing or junk values", () => {
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme("purple", false)).toBe("light");
  });
});

describe("PALETTES", () => {
  it("keeps light exactly as shipped", () => {
    expect(PALETTES.light).toMatchObject({
      paper: "#eceef4", card: "#f8f9fc", ink: "#141a3a", field: "#ffffff",
      cobalt: "#2447ff", cobaltFill: "#2447ff", coral: "#ff5236", onAccent: "#ffffff",
      rise: "#eff1fc", pointAlpha: 1,
    });
  });
  it.each(["light", "dark"] as const)("%s meets contrast floors", (t) => {
    const p = PALETTES[t];
    expect(contrast(p.ink, p.paper)).toBeGreaterThanOrEqual(7);
    expect(contrast(mixHex(p.ink, p.paper, 0.72), p.paper)).toBeGreaterThanOrEqual(4.5); // ink-2
    expect(contrast(mixHex(p.ink, p.paper, 0.5), p.paper)).toBeGreaterThanOrEqual(3);    // ink-3
    expect(contrast(p.cobalt, p.paper)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(p.cobalt, p.card)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(p.onAccent, p.cobaltFill)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(p.ink, p.field)).toBeGreaterThanOrEqual(7);
  });
  it("rise #eff1fc is the sRGB encoding of the old linear vec3(0.86, 0.88, 0.97)", () => {
    const c = new THREE.Color(PALETTES.light.rise); // ColorManagement converts to linear
    expect(c.r).toBeCloseTo(0.86, 2);
    expect(c.g).toBeCloseTo(0.88, 2);
    expect(c.b).toBeCloseTo(0.97, 2);
  });
});
