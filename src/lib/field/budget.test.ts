import { describe, expect, it } from "vitest";
import { IDLE_AFTER_MS, IDLE_DIM, createLoopGate, shouldIdle } from "./budget";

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

describe("createLoopGate", () => {
  const fakeRaf = () => {
    const queue = new Map<number, (t: number) => void>();
    let next = 1;
    return {
      raf: (cb: (t: number) => void) => (queue.set(next, cb), next++),
      caf: (id: number) => void queue.delete(id),
      pending: () => queue.size,
      flush: (t: number) => {
        const cbs = [...queue.values()];
        queue.clear();
        cbs.forEach((cb) => cb(t));
      },
    };
  };

  it("never runs two frame chains, whatever the pause/resume order", () => {
    const r = fakeRaf();
    let frames = 0;
    const gate = createLoopGate(() => frames++, r.raf, r.caf);
    expect(gate.running()).toBe(false);
    gate.pause(); // pause before start (hidden tab) is a no-op
    expect(gate.resume()).toBe(true);
    expect(gate.resume()).toBe(false); // already running: no second chain
    expect(r.pending()).toBe(1);
    r.flush(16);
    r.flush(32);
    expect(frames).toBe(2);
    expect(r.pending()).toBe(1);
    gate.pause();
    gate.pause();
    expect(gate.running()).toBe(false);
    expect(r.pending()).toBe(0);
    expect(gate.resume()).toBe(true);
    expect(r.pending()).toBe(1);
  });

  it("can pause from inside a frame", () => {
    const r = fakeRaf();
    const gate = createLoopGate(() => gate.pause(), r.raf, r.caf);
    gate.resume();
    r.flush(16);
    expect(gate.running()).toBe(false);
    expect(r.pending()).toBe(0);
  });
});
