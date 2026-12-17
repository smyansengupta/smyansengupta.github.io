import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollToPlugin);

/**
 * Seconds for a glide of `px` pixels. Grows with distance (counted in viewports) so a long trip
 * reads as travel through the page rather than a jump; capped so the far end never drags.
 */
export function glideDuration(px: number, viewport: number): number {
  const screens = Math.abs(px) / Math.max(viewport, 1);
  return Math.min(2.4, Math.max(0.7, 0.55 + 0.32 * screens));
}

/** Where the browser itself would land for this element: honours scroll-padding-top and scroll-margin-top. */
function landingY(el: HTMLElement): number {
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const y = el.getBoundingClientRect().top + window.scrollY - pad - margin;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return Math.min(Math.max(0, y), max);
}

/**
 * Scroll the window to `target` (an element, or null for the page top) the way a person would:
 * a real eased scroll, so the scrubbed field (falling name, terrain, dimming) plays along.
 * A wheel/touch/key from the user takes over mid-glide. Reduced motion jumps instead.
 */
export function glideTo(target: HTMLElement | null, onDone?: () => void): void {
  const y = target ? landingY(target) : 0;
  gsap.killTweensOf(window);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo({ top: y, behavior: "instant" });
    onDone?.();
    return;
  }
  gsap.to(window, {
    scrollTo: { y, autoKill: true },
    duration: glideDuration(y - window.scrollY, window.innerHeight),
    ease: "power2.inOut",
    onComplete: onDone,
  });
}
