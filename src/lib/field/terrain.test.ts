import { describe, expect, it } from "vitest";
import type { Peak } from "@/data/projects";
import { MAX_PEAKS, TERRAIN_GLSL, heightAt } from "./terrain";

const lone: Peak[] = [{ x: 0, z: 0, a: 2, g: 1 }];

describe("terrain", () => {
  it("heightAt at a lone peak centre ≈ a (±0.25 for waves)", () => {
    expect(Math.abs(heightAt(0, 0, lone, 0) - 2)).toBeLessThanOrEqual(0.25);
  });
  it("heightAt 4g away from all peaks < 0.3", () => {
    expect(heightAt(4, 0, lone, 0)).toBeLessThan(0.3);
  });
  it("heightAt is deterministic for fixed t", () => {
    expect(heightAt(1.3, -0.7, lone, 2.5)).toBe(heightAt(1.3, -0.7, lone, 2.5));
  });
  it("TERRAIN_GLSL declares the peaks uniform and H()", () => {
    expect(MAX_PEAKS).toBe(8);
    expect(TERRAIN_GLSL).toContain("uPeaks[8]");
    expect(TERRAIN_GLSL).toContain("float H(vec2 p)");
  });
});
