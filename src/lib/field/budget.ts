/** Render budget for the field loop (Task 7). */
export const IDLE_DIM = 0.85;
export const IDLE_AFTER_MS = 1000;

/** The field is fully dimmed behind solid sections and nothing has scrolled for a while: stop drawing. */
export function shouldIdle(dim: number, msSinceScroll: number): boolean {
  return dim >= IDLE_DIM - 1e-3 && msSinceScroll >= IDLE_AFTER_MS;
}
