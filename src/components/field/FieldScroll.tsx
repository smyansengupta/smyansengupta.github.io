"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { HERO_CAM, OVERVIEW_CAM } from "@/lib/field/camera";
import { addFallTweens } from "@/lib/field/fall";
import { IDLE_DIM } from "@/lib/field/budget";
import { useFieldHandle } from "./fieldStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** The field dims to this behind #experience and below; the render loop idles there. */
const DIM = IDLE_DIM;

let hashJumped = false;
// Whether the user has scrolled by hand since load. scrollY alone can't tell: the browser's own
// fragment scroll (smooth, via scroll-behavior) may be half-way when the field becomes ready.
let userScrolled = false;
if (typeof window !== "undefined") {
  const mark = () => {
    userScrolled = true;
  };
  for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"] as const)
    addEventListener(ev, mark, { once: true, passive: true });
}
/** Deep link: settle on the hash target, unless the user has already scrolled. */
function jumpToHashOnce() {
  if (hashJumped) return;
  hashJumped = true;
  if (userScrolled) return;
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (nav?.type === "reload" || nav?.type === "back_forward") return;
  try {
    const id = decodeURIComponent(location.hash.slice(1));
    const el = id ? document.getElementById(id) : null;
    el?.scrollIntoView({ behavior: "instant", block: "start" });
  } catch {
    /* malformed hash: stay put */
  }
}

/**
 * Scroll choreography for the field scene (Task 5): the hero name falls onto the
 * terrain across #fall, then #experience dims the field. Orbit is owned by ProjectExplorer.
 * Every uniform/camera value is a pure function of scroll position (scrubbed tweens).
 */
export default function FieldScroll() {
  const handle = useFieldHandle();

  useGSAP(
    () => {
      if (!handle) return;
      const fall = document.getElementById("fall");
      const exp = document.getElementById("experience");
      if (!fall || !exp) return;
      const { uniforms: u, cam } = handle;
      const hero = document.querySelector<HTMLElement>(".hero");
      // Fade only the visible hero foot: the sr-only h1 stays in the accessibility tree.
      const heroText = document.querySelector<HTMLElement>(".hero-text");
      const heroLinks = document.querySelector<HTMLElement>(".hero-ctas");

      // Deep link (/#projects): settle on the anchor before the triggers measure, so they
      // start at the right progress instead of scrubbing there. Chrome's own fragment
      // scroll can be cancelled by ScrollTrigger's refresh, so do it explicitly, once per load.
      jumpToHashOnce();

      const scrubbed: ScrollTrigger[] = [];
      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          if (ctx.conditions?.reduce) {
            const setFallen = (on: boolean) => {
              gsap.set([u.uFall, u.uLand], { value: on ? 1 : 0 });
              gsap.set(cam, on ? OVERVIEW_CAM : HERO_CAM);
              // The hero DOM is left alone: at this point it is still half on screen, and
              // popping it out would be a jump of its own.
            };
            ScrollTrigger.create({
              trigger: fall,
              start: "top center",
              end: "max",
              onToggle: (self) => setFallen(self.isActive),
            });
            ScrollTrigger.create({
              trigger: exp,
              start: "top center",
              end: "max",
              onToggle: (self) => gsap.set(u.uDim, { value: self.isActive ? DIM : 0 }),
            });
            return;
          }

          // From the page top (hero) to the end of #fall, so the name loosens while the hero is on screen.
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: hero ?? fall,
              start: "top top",
              endTrigger: fall,
              end: "bottom bottom",
              scrub: 0.6,
            },
          });
          addFallTweens(tl, { uFall: u.uFall, uLand: u.uLand, cam, heroText, heroLinks });
          if (tl.scrollTrigger) scrubbed.push(tl.scrollTrigger);

          const dim = gsap.fromTo(
            u.uDim,
            { value: 0 },
            {
              value: DIM,
              ease: "none",
              scrollTrigger: {
                trigger: exp,
                start: "top bottom",
                end: "top center",
                scrub: 0.6,
              },
            },
          );
          if (dim.scrollTrigger) scrubbed.push(dim.scrollTrigger);
        },
      );

      // Triggers exist now; measure against the current scroll and snap (not scrub) to it,
      // so a /#projects deep link shows the landed state immediately.
      ScrollTrigger.refresh();
      for (const st of scrubbed) st.getTween()?.progress(1);

      return () => mm.revert();
    },
    { dependencies: [handle], revertOnUpdate: true },
  );

  return null;
}
