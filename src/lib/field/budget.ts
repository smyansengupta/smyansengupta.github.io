/** Render budget for the field loop (Task 7). */
export const IDLE_DIM = 0.85;
export const IDLE_AFTER_MS = 1000;

/** The field is fully dimmed behind solid sections and nothing has scrolled for a while: stop drawing. */
export function shouldIdle(dim: number, msSinceScroll: number): boolean {
  return dim >= IDLE_DIM - 1e-3 && msSinceScroll >= IDLE_AFTER_MS;
}

/**
 * A rAF loop whose frame id is the only state, so there can never be two chains:
 * running iff a frame is scheduled. pause() is a no-op when stopped, resume() when running.
 */
export function createLoopGate(
  frame: (now: number) => void,
  raf: (cb: (now: number) => void) => number,
  caf: (id: number) => void,
) {
  let id = 0;
  const tick = (now: number) => {
    id = raf(tick);
    frame(now);
  };
  return {
    running: () => id !== 0,
    /** Schedules the loop; returns false if it was already running. */
    resume(): boolean {
      if (id) return false;
      id = raf(tick);
      return true;
    },
    pause() {
      if (!id) return;
      caf(id);
      id = 0;
    },
  };
}
