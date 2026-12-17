"use client";

import { useEffect } from "react";
import { PALETTES, THEME_KEY, resolveTheme, type Theme } from "@/lib/theme";

const readStored = () => {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
};

/** This session's pick, for when storage is blocked and readStored() can't remember it. */
let sessionChoice: Theme | null = null;

/** Browser chrome follows the chosen theme; the media-query metas from viewport.themeColor stay the no-JS default. */
const syncThemeColor = (theme: Theme) => {
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
    m.content = PALETTES[theme].paper;
  });
};

const apply = (theme: Theme) => {
  document.documentElement.dataset.theme = theme;
  syncThemeColor(theme);
};

/** Top-bar sun/moon button that flips light/dark: a sun in light, morphing to a moon in dark. The icon state and labels follow from data-theme, so SSR and client markup match. */
export default function ThemeToggle() {
  useEffect(() => {
    syncThemeColor(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => apply(resolveTheme(readStored() ?? sessionChoice, e.matches));
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const toggle = () => {
    const next: Theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    sessionChoice = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if ("startViewTransition" in document && !reduce) {
      (document as Document & { startViewTransition: (cb: () => void) => unknown }).startViewTransition(() =>
        apply(next),
      );
    } else {
      apply(next);
    }
  };

  return (
    <button type="button" className="theme-btn" onClick={toggle}>
      {/* One icon that morphs: in light it's a sun (moon on click), in dark the disc grows, a cutter slides in to
          carve the crescent, and the rays spin away. All driven by CSS transitions off :root[data-theme]. */}
      {/* The 26-unit viewBox gives the rays' round caps a margin, so no renderer clips them. */}
      <svg viewBox="-1 -1 26 26" aria-hidden="true">
        <mask id="theme-icon-cut" maskUnits="userSpaceOnUse" x="-1" y="-1" width="26" height="26">
          <rect x="-1" y="-1" width="26" height="26" fill="#fff" />
          <circle className="theme-icon-cutter" cx="18" cy="7" r="7" fill="#000" />
        </mask>
        <g mask="url(#theme-icon-cut)">
          <circle className="theme-icon-disc" cx="12" cy="12" r="9" fill="currentColor" />
        </g>
        <g
          className="theme-icon-rays"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M4.6 19.4l1.4-1.4M18 6l1.4-1.4" />
        </g>
      </svg>
      <span className="theme-to-dark sr-only">Switch to dark theme</span>
      <span className="theme-to-light sr-only">Switch to light theme</span>
    </button>
  );
}
