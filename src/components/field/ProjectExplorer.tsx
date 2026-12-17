"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { projects } from "@/data/projects";
import { OVERVIEW_CAM, focusCam } from "@/lib/field/camera";
import SectionHeading from "@/components/SectionHeading";
import ProjectCard, { ProjectLink } from "./ProjectCard";
import { StaticProjects } from "./StaticFallback";
import { getFieldHandle, useFieldFailed, useFieldHandle } from "./fieldStore";

const N = projects.length;
const FORM_FIELD = "input,textarea,select,[contenteditable]:not([contenteditable=false])";
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * #projects (Task 6): a 100dvh window onto the landed terrain. Each project's peak gets a pin;
 * a pin, a pill or ←/→ focuses the camera on it and opens its card; Esc / the X button returns to the overview.
 * This component is the single owner of the canvas's orbit flag (on iff #projects is >= 50% in view).
 * While a card is open the rendered scene is shifted (FieldHandle.view) so the peak stays beside it.
 * Without WebGL (useFieldFailed) the section is a plain ProjectItem list.
 */
function setView(x: number, y: number, instant: boolean, tween: { current: gsap.core.Tween | null }) {
  const h = getFieldHandle();
  if (!h) return;
  tween.current?.kill();
  tween.current = null;
  if (instant || reducedMotion()) Object.assign(h.view, { x, y });
  else tween.current = gsap.to(h.view, { x, y, duration: 1.1, ease: "expo.out" });
}

export default function ProjectExplorer() {
  const handle = useFieldHandle();
  const failed = useFieldFailed();
  const [sel, setSel] = useState(-1);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const pinRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const selRef = useRef(-1);
  const inViewRef = useRef(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [orbitAllowed, setOrbitAllowed] = useState(false);
  // Only our own camera tween: gsap.killTweensOf(cam) would also kill the fall timeline's cam tween.
  const camTween = useRef<gsap.core.Tween | null>(null);
  const viewTween = useRef<gsap.core.Tween | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const pillsRef = useRef<HTMLElement>(null);

  const focus = useCallback((i: number, trigger?: HTMLElement | null) => {
    if (selRef.current < 0) {
      const active = document.activeElement;
      triggerRef.current = trigger ?? (active instanceof HTMLElement ? active : null);
    }
    selRef.current = i;
    setSel(i);
    const h = getFieldHandle();
    if (!h) return;
    h.uniforms.uSel.value = i;
    const target = focusCam(projects[i].peak, h.cam); // th unchanged
    camTween.current?.kill();
    camTween.current = null;
    if (reducedMotion()) Object.assign(h.cam, target);
    else camTween.current = gsap.to(h.cam, { ...target, duration: 1.1, ease: "expo.out" });
  }, []);

  const overview = useCallback(
    ({ instant = false, restoreFocus = false }: { instant?: boolean; restoreFocus?: boolean } = {}) => {
      const closing = selRef.current;
      const wasOpen = closing >= 0;
      // Focus was inside the card (about to unmount): move it somewhere real even on IO-driven clears.
      const active = document.activeElement;
      const focusInCard = !!active?.closest(".explorer-card");
      selRef.current = -1;
      setSel(-1);
      const h = getFieldHandle();
      if (h) {
        h.uniforms.uSel.value = -1;
        camTween.current?.kill();
        camTween.current = null;
        if (instant || reducedMotion()) Object.assign(h.cam, OVERVIEW_CAM);
        else if (wasOpen) camTween.current = gsap.to(h.cam, { ...OVERVIEW_CAM, duration: 1.1, ease: "expo.out" });
        setView(0, 0, instant || !wasOpen, viewTween);
      }
      if (wasOpen && (restoreFocus || focusInCard)) {
        const t = triggerRef.current;
        const usable = t && t !== document.body && t.isConnected && t.tabIndex >= 0;
        (usable ? t : pillRefs.current[closing])?.focus({ preventScroll: true });
      }
      triggerRef.current = null;
    },
    [],
  );

  const step = useCallback(
    (d: 1 | -1) => {
      const s = selRef.current;
      focus(s < 0 ? (d > 0 ? 0 : N - 1) : (s + d + N) % N);
    },
    [focus],
  );

  // Keep the focused summit (the camera target, at screen centre) in the open area beside the
  // card: left of a side card, or above a bottom sheet, and below the heading row.
  // Layout offsets (offsetLeft/Top) ignore the card's entrance transform.
  // Re-run on resize too: the card's layout (side card vs sheet) and the viewport both change.
  useLayoutEffect(() => {
    if (sel < 0) return;
    const layout = (instant: boolean) => {
      const card = document.querySelector<HTMLElement>(".explorer-card");
      if (!card) return;
      const top = topRef.current?.getBoundingClientRect().bottom ?? 0;
      const sheet = card.offsetWidth > innerWidth * 0.6;
      const bottom = sheet ? card.offsetTop : (pillsRef.current?.getBoundingClientRect().top ?? innerHeight);
      const y = innerHeight / 2 - (top + bottom) / 2;
      const x = sheet ? 0 : Math.max(0, (innerWidth - card.offsetLeft) / 2);
      setView(x, y, instant, viewTween);
    };
    layout(false);
    const onResize = () => layout(true);
    addEventListener("resize", onResize);
    return () => removeEventListener("resize", onResize);
  }, [sel]);

  // Focus moves to the card title whenever a project opens or changes.
  useEffect(() => {
    if (sel >= 0) titleRef.current?.focus({ preventScroll: true });
  }, [sel]);

  // In-view tracking: >= 50% of #projects visible. Leaving resets the selection so the
  // fall scrub (above) and the dim (below) resume from consistent camera values.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        const now = entry.intersectionRatio >= 0.5;
        if (now === inViewRef.current) return;
        inViewRef.current = now;
        setInView(now);
        if (now) return;
        if (entry.boundingClientRect.top > 0) overview({ instant: true }); // back up into #fall
        else overview(); // on down into #experience
      },
      { threshold: [0, 0.5, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [overview]);

  // Orbit ownership.
  // No orbit on touch / coarse pointers or narrow windows (ruling 8), tracked live.
  useEffect(() => {
    const mq = matchMedia("(max-width: 767px), (pointer: coarse)");
    const sync = () => setOrbitAllowed(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    handle?.setOrbitEnabled(inView && orbitAllowed);
  }, [handle, inView, orbitAllowed]);
  useEffect(() => {
    if (!handle) return;
    return () => {
      if (getFieldHandle() === handle) handle.setOrbitEnabled(false);
      camTween.current?.kill();
      camTween.current = null;
      viewTween.current?.kill();
      viewTween.current = null;
    };
  }, [handle]);

  // Pins follow the projected peaks: one rAF loop, only while #projects is in view.
  useEffect(() => {
    if (!handle || !inView) return;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      // Pins never sit over the heading bar or the pill row.
      const top = (topRef.current?.getBoundingClientRect().bottom ?? 0) + 14;
      const bottom = (pillsRef.current?.getBoundingClientRect().top ?? innerHeight) - 14;
      for (let i = 0; i < N; i++) {
        const pin = pinRefs.current[i];
        if (!pin) continue;
        const s = handle.peakScreen(i);
        pin.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
        pin.style.visibility = s.visible && s.y > top && s.y < bottom ? "" : "hidden";
      }
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [handle, inView]);

  // ←/→/Esc, only while #projects is in view and not typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!inViewRef.current || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target instanceof Element && e.target.closest(FORM_FIELD)) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        step(e.key === "ArrowRight" ? 1 : -1);
      } else if (e.key === "Escape" && selRef.current >= 0) {
        overview({ restoreFocus: true });
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [step, overview]);

  const current = sel >= 0 ? projects[sel] : null;
  const heading = (
    <SectionHeading id="projects-heading" label="Projects" title="Selected work" />
  );

  if (failed) {
    return (
      <section id="projects" ref={sectionRef} className="section solid" aria-labelledby="projects-heading">
        <div className="wrap">
          {heading}
          <StaticProjects />
        </div>
      </section>
    );
  }

  return (
    <section id="projects" ref={sectionRef} className="explorer" aria-labelledby="projects-heading">
      <div className="explorer-top wrap" ref={topRef}>
        {heading}
        <p className="explorer-hint label" aria-hidden="true">
          Pick a peak{" "}
          <span className="explorer-hint-fine">· drag to orbit · ← → to step · Esc for overview</span>
        </p>
      </div>

      <nav className="explorer-pills wrap" aria-label="Projects" ref={pillsRef}>
        {projects.map((p, i) => (
          <button
            key={p.title}
            type="button"
            ref={(el) => {
              pillRefs.current[i] = el;
            }}
            aria-pressed={sel === i}
            className={sel === i ? "on" : undefined}
            onClick={(e) => focus(i, e.currentTarget)}
          >
            {p.title}
          </button>
        ))}
      </nav>

      {/* Pins are a pointer affordance only: the pills are the keyboard / screen-reader route. */}
      <div className={`explorer-pins${inView && handle ? " on" : ""}`} aria-hidden="true">
        {projects.map((p, i) => (
          <button
            key={p.title}
            ref={(el) => {
              pinRefs.current[i] = el;
            }}
            type="button"
            className={`explorer-pin${sel === i ? " on" : ""}`}
            tabIndex={-1}
            onClick={(e) => focus(i, e.currentTarget)}
          >
            <i />
            <span>{p.title}</span>
          </button>
        ))}
      </div>

      {current && (
        <ProjectCard
          key={sel}
          project={current}
          index={sel}
          total={N}
          titleRef={titleRef}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
          onClose={() => overview({ restoreFocus: true })}
        />
      )}

      {/* Full text for screen readers; its links are out of the tab order (no invisible focus stops). */}
      <ul className="sr-only" aria-label="All projects">
        {projects.map((p) => (
          <li key={p.title}>
            <h3>{p.title}</h3>
            {p.dates && <p>{p.dates}</p>}
            {p.achievement && <p>{p.achievement}</p>}
            <p>{p.description}</p>
            <p>Technologies: {p.technologies.join(", ")}</p>
            <ul>
              {p.links.map((l) => (
                <li key={l.label}>
                  <ProjectLink link={l} tabIndex={-1} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
