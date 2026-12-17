"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { HERO_CAM, OVERVIEW_CAM } from "@/lib/field/camera";
import { addFallTweens } from "@/lib/field/fall";
import { getFieldHandle, useFieldHandle } from "./fieldStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const DIM = 0.85;

let hashJumped = false;
/** Deep link: settle on the hash target, unless the user has already scrolled. */
function jumpToHashOnce() {
  if (hashJumped) return;
  hashJumped = true;
  if (window.scrollY > 0) return; // user moved already, or the browser restored a position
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
 * terrain across #fall, then #experience dims the field and hands the pointer back.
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

      // Deep link (/#projects): settle on the anchor before the triggers measure, so they
      // start at the right progress instead of scrubbing there. Chrome's own fragment
      // scroll can be cancelled by ScrollTrigger's refresh, so do it explicitly, once per load.
      jumpToHashOnce();

      let orbitOn: boolean | null = null;
      const setOrbit = (on: boolean) => {
        if (on === orbitOn) return;
        orbitOn = on;
        handle.setOrbitEnabled(on);
      };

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
              onToggle: (self) => {
                gsap.set(u.uDim, { value: self.isActive ? DIM : 0 });
                setOrbit(!self.isActive);
              },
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
          addFallTweens(tl, { uFall: u.uFall, uLand: u.uLand, cam, hero });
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
                onUpdate: (self) => setOrbit(self.progress <= 0.5),
                onRefresh: (self) => setOrbit(self.progress <= 0.5),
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

      return () => {
        mm.revert();
        if (getFieldHandle() === handle) handle.setOrbitEnabled(true);
      };
    },
    { dependencies: [handle], revertOnUpdate: true },
  );

  return null;
}
