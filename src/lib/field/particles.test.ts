import { describe, it, expect } from "vitest";
import {
  capPoints,
  cloudPoints,
  fallProgress,
  groundPoints,
  fitToCount,
  mulberry32,
  nameFontPx,
  sampleName,
} from "./particles";

describe("capPoints", () => {
  const mk = (n: number): [number, number][] =>
    Array.from({ length: n }, (_, i) => [i, i]);
  it("returns <= max and keeps all when under max", () => {
    expect(capPoints(mk(100), 10, mulberry32(1)).length).toBeLessThanOrEqual(10);
    expect(capPoints(mk(5), 10, mulberry32(1))).toHaveLength(5);
  });
});

describe("groundPoints", () => {
  it("all within radius 6.2", () => {
    const g = groundPoints(500, 6.2, mulberry32(2));
    expect(g).toHaveLength(1000);
    for (let i = 0; i < g.length; i += 2) {
      expect(Math.hypot(g[i], g[i + 1])).toBeLessThanOrEqual(6.2 + 1e-6);
    }
  });
});

describe("cloudPoints", () => {
  it("has 3n finite values", () => {
    const c = cloudPoints(200, mulberry32(3));
    expect(c).toHaveLength(600);
    expect(Array.from(c).every(Number.isFinite)).toBe(true);
  });
});

describe("fallProgress", () => {
  it("is 0 at uFall=0 and 1 at uFall=1", () => {
    for (const s of [0, 0.3, 0.7, 1]) {
      expect(fallProgress(0, s)).toBe(0);
      expect(fallProgress(1, s)).toBe(1);
    }
  });
  it("is monotonic in uFall", () => {
    let prev = -1;
    for (let u = 0; u <= 1; u += 0.05) {
      const v = fallProgress(u, 0.5);
      expect(v).toBeGreaterThanOrEqual(prev);
      prev = v;
    }
  });
  it("seed 0 lands before seed 1", () => {
    expect(fallProgress(0.6, 0)).toBeGreaterThan(fallProgress(0.6, 1));
  });
});

describe("mulberry32", () => {
  it("is deterministic and in [0,1)", () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    for (let i = 0; i < 20; i++) {
      const v = a();
      expect(v).toBe(b());
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe("fitToCount", () => {
  const mk = (n: number): [number, number][] =>
    Array.from({ length: n }, (_, i) => [i, -i]);
  it("caps to exactly n when over", () => {
    expect(fitToCount(mk(500), 100, mulberry32(2))).toHaveLength(100);
  });
  it("pads by repeating existing points when under", () => {
    const out = fitToCount(mk(3), 8, mulberry32(2));
    expect(out).toHaveLength(8);
    expect(out.slice(0, 3)).toEqual(mk(3));
    for (const p of out) expect(p[1]).toBe(-p[0]);
  });
  it("returns [] for empty input", () => {
    expect(fitToCount([], 5, mulberry32(2))).toEqual([]);
  });
});

describe("nameFontPx", () => {
  it("matches J's sizing", () => {
    expect(nameFontPx(1440, 900)).toBeCloseTo(1200 / 4.4);
    expect(nameFontPx(375, 812)).toBeCloseTo(295 / 4.4);
    expect(nameFontPx(1440, 400)).toBeCloseTo(400 / 3.2);
  });
});

describe("sampleName step override", () => {
  const stubDocument = () => {
    const ctx = {
      fillStyle: "", font: "", textAlign: "", textBaseline: "",
      fillText: () => {},
      getImageData: (_x: number, _y: number, w: number, h: number) => ({
        data: new Uint8ClampedArray(w * h * 4).fill(255),
      }),
    };
    (globalThis as { document?: unknown }).document = {
      createElement: () => ({ width: 0, height: 0, getContext: () => ctx }),
    };
  };
  it("uses the font-derived step by default and the override when given", () => {
    stubDocument();
    try {
      // fs=100 -> default step max(3, round(100/62)) = 3 -> 10x10 grid on 30x30
      expect(sampleName(["a", "b"], 30, 30, "800 100px X")).toHaveLength(100);
      expect(sampleName(["a", "b"], 30, 30, "800 100px X", 2)).toHaveLength(225);
      expect(sampleName(["a", "b"], 30, 30, "800 100px X", 1)).toHaveLength(900);
    } finally {
      delete (globalThis as { document?: unknown }).document;
    }
  });
});

describe("sampleName zero-size guard", () => {
  it("returns [] without touching the DOM when w or h <= 0", () => {
    // No document stub: a guarded call must not create a canvas (getImageData(0 size) throws IndexSizeError).
    expect(sampleName(["a", "b"], 0, 30, "800 100px X")).toEqual([]);
    expect(sampleName(["a", "b"], 30, 0, "800 100px X")).toEqual([]);
    expect(sampleName(["a", "b"], -5, -5, "800 100px X")).toEqual([]);
    expect(sampleName(["a", "b"], NaN, 30, "800 100px X")).toEqual([]);
  });
});
