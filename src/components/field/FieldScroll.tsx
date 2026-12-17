"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { HERO_CAM, OVERVIEW_CAM } from "@/lib/field/camera";
import { CAM_EASE, FALL_SEGMENTS } from "@/lib/field/fall";
import { useFieldHandle } from "./fieldStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const DIM = 0.85;
const span = ([a, b]: readonly [number, number]) => ({ at: a, duration: b - a });

let hashJumped = false;
function jumpToHashOnce() {
  if (hashJumped) return;
  hashJumped = true;
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (nav?.type === "reload" || nav?.type === "back_forward") return; // browser restores scroll
  const id = decodeURIComponent(location.hash.slice(1));
  const el = id ? document.getElementById(id) : null;
  el?.scrollIntoView({ behavior: "instant", block: "start" });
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

          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: fall, start: "top top", end: "bottom bottom", scrub: 0.6 },
          });
          const f = span(FALL_SEGMENTS.fall);
          const l = span(FALL_SEGMENTS.land);
          const c = span(FALL_SEGMENTS.cam);
          const h = span(FALL_SEGMENTS.hero);
          tl.fromTo(u.uFall, { value: 0 }, { value: 1, duration: f.duration }, f.at)
            .fromTo(u.uLand, { value: 0 }, { value: 1, duration: l.duration }, l.at)
            .fromTo(cam, { ...HERO_CAM }, { ...OVERVIEW_CAM, duration: c.duration, ease: CAM_EASE }, c.at);
          if (hero) tl.fromTo(hero, { opacity: 1 }, { opacity: 0, duration: h.duration }, h.at);

          gsap.fromTo(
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
        },
      );

      // Triggers exist now; measure against the current scroll (e.g. a /#projects deep link).
      ScrollTrigger.refresh();

      return () => {
        mm.revert();
        handle.setOrbitEnabled(true);
      };
    },
    { dependencies: [handle], revertOnUpdate: true },
  );

  return null;
}
