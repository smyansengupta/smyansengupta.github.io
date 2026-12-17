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

/** Top-bar pill that flips light/dark. Labels are swapped by CSS from data-theme, so SSR and client markup match. */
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
      <span className="theme-to-dark">
        <span className="sr-only">Switch to </span>Dark<span className="sr-only"> theme</span>
      </span>
      <span className="theme-to-light">
        <span className="sr-only">Switch to </span>Light<span className="sr-only"> theme</span>
      </span>
    </button>
  );
}
