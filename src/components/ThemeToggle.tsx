"use client";

import { useEffect } from "react";
import { THEME_KEY, resolveTheme, type Theme } from "@/lib/theme";

const readStored = () => {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
};

const apply = (theme: Theme) => {
  document.documentElement.dataset.theme = theme;
};

/** Top-bar pill that flips light/dark. Labels are swapped by CSS from data-theme, so SSR and client markup match. */
export default function ThemeToggle() {
  useEffect(() => {
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => apply(resolveTheme(readStored(), e.matches));
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const toggle = () => {
    const next: Theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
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
