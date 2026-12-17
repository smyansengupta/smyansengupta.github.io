import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { PALETTES, THEME_INIT_SCRIPT, contrast, mixHex, resolveTheme } from "./theme";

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

describe("globals.css tokens", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  const tokenBlock = css.match(/:root\s*\{[\s\S]*?\n\}/)![0];
  const kebab = (k: string) => k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());

  it.each(["paper", "card", "ink", "field", "cobalt", "cobaltFill", "coral", "onAccent"] as const)(
    "--%s matches PALETTES", (k) => {
      const m = tokenBlock.match(new RegExp(`--${kebab(k)}:\\s*light-dark\\((#[0-9a-f]{6}),\\s*(#[0-9a-f]{6})\\)`, "i"));
      expect(m?.[1].toLowerCase()).toBe(PALETTES.light[k]);
      expect(m?.[2].toLowerCase()).toBe(PALETTES.dark[k]);
    });

  it("--shadow matches PALETTES", () => {
    const m = tokenBlock.match(/--shadow:\s*light-dark\((rgba\([^)]*\)),\s*(rgba\([^)]*\))\)/);
    expect(m?.[1].replace(/\s/g, "")).toBe(PALETTES.light.shadow);
    expect(m?.[2].replace(/\s/g, "")).toBe(PALETTES.dark.shadow);
  });

  it("has no color literals outside the token block", () => {
    const rest = css.replace(tokenBlock, "");
    expect(rest.match(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/gi)).toBeNull();
  });

  it("declares color-scheme for both explicit themes", () => {
    expect(css).toMatch(/:root\[data-theme="dark"\]\s*\{\s*color-scheme:\s*dark/);
    expect(css).toMatch(/:root\[data-theme="light"\]\s*\{\s*color-scheme:\s*light/);
  });
});

describe("THEME_INIT_SCRIPT", () => {
  function run(stored: string | null | Error, systemDark: boolean) {
    const root = { dataset: {} as Record<string, string> };
    const storage = {
      getItem: () => {
        if (stored instanceof Error) throw stored;
        return stored;
      },
    };
    const mm = () => ({ matches: systemDark });
    new Function("localStorage", "matchMedia", "document", THEME_INIT_SCRIPT)(storage, mm, {
      documentElement: root,
    });
    return root.dataset.theme;
  }

  it("uses the stored theme", () => {
    expect(run("dark", false)).toBe("dark");
  });
  it("follows the system when nothing is stored", () => {
    expect(run(null, true)).toBe("dark");
  });
  it("survives a throwing localStorage", () => {
    expect(() => run(new Error("denied"), true)).not.toThrow();
    expect(run(new Error("denied"), true)).toBe("dark");
  });
  it("ignores junk", () => {
    expect(run("sepia", false)).toBe("light");
  });
});
