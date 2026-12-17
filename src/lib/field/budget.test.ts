import { describe, expect, it } from "vitest";
import { IDLE_AFTER_MS, IDLE_DIM, shouldIdle } from "./budget";

describe("shouldIdle", () => {
  it("idles only when fully dimmed and scroll has been quiet for 1s", () => {
    expect(shouldIdle(IDLE_DIM, IDLE_AFTER_MS)).toBe(true);
    expect(shouldIdle(IDLE_DIM, IDLE_AFTER_MS - 1)).toBe(false);
    expect(shouldIdle(0.5, 10_000)).toBe(false);
    expect(shouldIdle(0, 10_000)).toBe(false);
  });
  it("tolerates float error just under the dim target", () => {
    expect(shouldIdle(IDLE_DIM - 1e-5, 5000)).toBe(true);
  });
});
