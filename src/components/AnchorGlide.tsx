"use client";

import { useEffect } from "react";
import { glideTo } from "@/lib/scrollTo";

/**
 * Turns every same-page link (href="#…") into a glide through the page instead of a jump,
 * so the field scene scrubs along as if the visitor had scrolled there themselves.
 */
export default function AnchorGlide() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href^='#']");
      if (!(link instanceof HTMLAnchorElement)) return;
      const hash = link.getAttribute("href") ?? "#";
      let target: HTMLElement | null = null;
      if (hash.length > 1) {
        try {
          target = document.getElementById(decodeURIComponent(hash.slice(1)));
        } catch {
          return;
        }
        if (!target) return; // unknown anchor: let the browser handle it
      }
      e.preventDefault();
      if (target) history.pushState(null, "", hash);
      else history.replaceState(null, "", location.pathname + location.search);
      // Let a link's own handler (e.g. closing the mobile menu and its scroll lock) settle first.
      requestAnimationFrame(() =>
        glideTo(target, () => {
          if (!target) return;
          // Move keyboard/screen-reader focus to the destination without scrolling again.
          if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
        }),
      );
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
