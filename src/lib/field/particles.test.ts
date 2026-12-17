import { describe, it, expect } from "vitest";
import {
  capPoints,
  cloudPoints,
  fallProgress,
  groundPoints,
  mulberry32,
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
