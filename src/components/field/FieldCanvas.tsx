"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { projects } from "@/data/projects";
import { MAX_PEAKS, heightAt } from "@/lib/field/terrain";
import {
  cloudPoints,
  fitToCount,
  groundPoints,
  mulberry32,
  nameFontPx,
  sampleName,
} from "@/lib/field/particles";
import { createLoopGate, shouldIdle } from "@/lib/field/budget";
import {
  FOV, HERO_CAM, camPosition, composeCam, heroUnproject, stepOrbit, type CamState,
} from "@/lib/field/camera";
import { POINTS_FRAG, POINTS_VERT, TERRAIN_FRAG, TERRAIN_VERT } from "@/lib/field/shaders";
import { PALETTES, type Theme } from "@/lib/theme";

type U<T> = { value: T };
export type FieldHandle = {
  uniforms: {
    uEvidence: U<number>;
    uFall: U<number>;
    uLand: U<number>;
    uDim: U<number>;
    uSel: U<number>;
    uMouse: U<THREE.Vector3>;
    uTime: U<number>;
  };
  cam: CamState;
  /** Shift of the rendered image in CSS px (+x moves the scene left, +y up), e.g. to clear an open card. */
  view: { x: number; y: number };
  /** Whether the render loop is currently drawing (false while idle/hidden). */
  running(): boolean;
  peakScreen(i: number): { x: number; y: number; visible: boolean };
  setOrbitEnabled(on: boolean): void;
  /** Read-only diagnostics (tests / devtools): current orbit offset and whether the terrain is drawn. */
  stats(): { orbitDth: number; terrainVisible: boolean; theme: Theme; clear: string };
};

type Props = { onReady: (h: FieldHandle) => void; onWebGLFail: () => void };

const GROUND_R = 6.2;
const NAME: [string, string] = ["Smyan", "Sengupta"];
const INTERACTIVE = "a,button,input,textarea,select,label,[role=button]";

export default function FieldCanvas({ onReady, onWebGLFail }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const cbs = useRef({ onReady, onWebGLFail });
  useEffect(() => {
    cbs.current = { onReady, onWebGLFail };
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    // ?nogl forces the static fallback (testing the no-WebGL path).
    if (new URLSearchParams(location.search).has("nogl")) {
      cbs.current.onWebGLFail();
      return;
    }
    // A fresh canvas per mount: cleanup forces context loss, so a canvas is never reused.
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none";
    host.appendChild(canvas);
    const mobile = matchMedia("(max-width: 767px)").matches;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count = mobile ? 4480 : 10080; // +12% over 4000/9000 for a denser name

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    } catch {
      canvas.remove();
      cbs.current.onWebGLFail();
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));

    let disposed = false;
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    const cam: CamState = { ...HERO_CAM };
    const peaks = projects.slice(0, MAX_PEAKS).map((p) => p.peak);
    const peakVecs = Array.from({ length: MAX_PEAKS }, (_, i) =>
      peaks[i] ? new THREE.Vector4(peaks[i].x, peaks[i].z, peaks[i].a, peaks[i].g) : new THREE.Vector4(),
    );

    const uniforms = {
      uEvidence: { value: 0 },
      uFall: { value: 0 },
      uLand: { value: 0 },
      uDim: { value: 0 },
      uSel: { value: -1 },
      uMouse: { value: new THREE.Vector3(0, 0, 0) },
      uTime: { value: 0 },
    };
    const shared = {
      ...uniforms,
      uPeaks: { value: peakVecs },
      uShock: { value: new THREE.Vector3(0, 0, -100) },
      uRes: { value: new THREE.Vector2(1, 1) },
      uDpr: { value: renderer.getPixelRatio() },
      uPaper: { value: new THREE.Color() },
      uInk: { value: new THREE.Color() },
      uCobalt: { value: new THREE.Color() },
      uCoral: { value: new THREE.Color() },
      uRise: { value: new THREE.Color() },
      uPointAlpha: { value: 1 },
    };

    // Palette follows <html data-theme>: uniforms + clear color, no scene rebuild.
    let theme: Theme = "light";
    const clearTmp = new THREE.Color();
    const readTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    const applyPalette = (t: Theme) => {
      const p = PALETTES[t];
      theme = t;
      shared.uPaper.value.set(p.paper);
      shared.uInk.value.set(p.ink);
      shared.uCobalt.value.set(p.cobalt);
      shared.uCoral.value.set(p.coral);
      shared.uRise.value.set(p.rise);
      shared.uPointAlpha.value = p.pointAlpha;
      renderer.setClearColor(p.paper);
    };
    applyPalette(readTheme());

    // Terrain: drawn first, never occludes the points.
    const terrainGeo = new THREE.PlaneGeometry(16, 16, 240, 240);
    terrainGeo.rotateX(-Math.PI / 2);
    const terrainMat = new THREE.ShaderMaterial({
      uniforms: shared, vertexShader: TERRAIN_VERT, fragmentShader: TERRAIN_FRAG, depthWrite: false,
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.renderOrder = 0;
    terrain.visible = false; // the loop shows it once the scene starts landing
    scene.add(terrain);

    const pointsGeo = new THREE.BufferGeometry();
    const pointsMat = new THREE.ShaderMaterial({
      uniforms: shared, vertexShader: POINTS_VERT, fragmentShader: POINTS_FRAG,
      transparent: true, depthTest: false, depthWrite: false,
    });
    const points = new THREE.Points(pointsGeo, pointsMat);
    points.frustumCulled = false;
    points.renderOrder = 1;

    let family = '"Inter Tight", sans-serif';
    let lastW = 0, lastH = 0;
    // Shrink the grid step until the name yields >= count distinct points (pad only below step 1).
    const sampleScreen = (w: number, h: number) => {
      const fs = nameFontPx(w, h);
      const font = `800 ${fs}px ${family}`;
      let step = Math.max(3, Math.round(fs / 62));
      let pts = sampleName(NAME, w, h, font, step);
      while (pts.length < count && step > 1) {
        step = Math.max(1, Math.min(step - 1, Math.floor(step * Math.sqrt(pts.length / count))));
        pts = sampleName(NAME, w, h, font, step);
      }
      return pts;
    };
    const writeName = (pts: [number, number][], w: number, h: number, out: Float32Array) => {
      const fit = fitToCount(pts.length ? pts : [[w / 2, h / 2]], count, Math.random);
      for (let i = 0; i < count; i++) {
        const [x, y] = heroUnproject(fit[i][0], fit[i][1], w, h);
        out[i * 3] = x;
        out[i * 3 + 1] = y;
        out[i * 3 + 2] = 0;
      }
      lastW = w;
      lastH = h;
    };

    const buildPoints = () => {
      const w = innerWidth, h = innerHeight;
      const pts = sampleScreen(w, h);
      const rand = mulberry32(7);
      const name = new Float32Array(count * 3);
      writeName(pts, w, h, name);
      const seed = new Float32Array(count);
      for (let i = 0; i < count; i++) seed[i] = rand();
      pointsGeo.setAttribute("position", new THREE.BufferAttribute(cloudPoints(count, rand), 3));
      pointsGeo.setAttribute("aName", new THREE.BufferAttribute(name, 3));
      pointsGeo.setAttribute("aGround", new THREE.BufferAttribute(groundPoints(count, GROUND_R, rand), 2));
      pointsGeo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
      scene.add(points);
    };

    const resampleName = () => {
      const attr = pointsGeo.getAttribute("aName") as THREE.BufferAttribute | undefined;
      if (!attr) return;
      const w = innerWidth, h = innerHeight;
      if (w <= 0 || h <= 0) return; // hidden pane: keep the last good sample
      // Skip mobile URL-bar height jitter: only resample on width or large height changes.
      if (w === lastW && Math.abs(h - lastH) < lastH * 0.2) return;
      writeName(sampleScreen(w, h), w, h, attr.array as Float32Array);
      attr.needsUpdate = true;
    };

    // Portrait screens zoom out on the landed terrain so it fits across (blended by uLand,
    // so the hero name, sampled at zoom 1, is unaffected).
    let fitZoom = 1;
    const applyZoom = () => {
      const z = 1 + (fitZoom - 1) * uniforms.uLand.value;
      if (Math.abs(camera.zoom - z) < 1e-4) return;
      camera.zoom = z;
      camera.updateProjectionMatrix();
    };

    // Image shift (handle.view), applied lazily in the loop.
    const view = { x: 0, y: 0 };
    let viewX = 0, viewY = 0;
    const applyView = () => {
      if (view.x === viewX && view.y === viewY) return;
      viewX = view.x;
      viewY = view.y;
      const w = innerWidth, h = innerHeight;
      if (viewX === 0 && viewY === 0) camera.clearViewOffset();
      else camera.setViewOffset(w, h, viewX, viewY, w, h);
    };
    const size = () => {
      const w = innerWidth, h = innerHeight;
      if (w <= 0 || h <= 0) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      fitZoom = Math.min(1, Math.max(0.48, camera.aspect / 1.1));
      viewX = viewY = 0; // re-applied at the new size on the next frame
      camera.clearViewOffset();
      camera.updateProjectionMatrix();
      shared.uRes.value.set(w, h);
    };
    size();

    // Pointer state.
    const mouseTarget = new THREE.Vector2();
    let mouseOn = 0;
    const orbit = { on: true, dth: 0, vel: 0, drag: false, lastX: 0 };
    const toNdc = (e: PointerEvent): [number, number] => [
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.clientY / innerHeight) * 2,
    ];
    const onMove = (e: PointerEvent) => {
      const [x, y] = toNdc(e);
      mouseTarget.set(x, y);
      mouseOn = 1;
      if (orbit.drag) {
        const dx = e.clientX - orbit.lastX;
        orbit.lastX = e.clientX;
        orbit.dth -= dx * 0.0048;
        orbit.vel = -dx * 0.0048;
      }
    };
    const onDown = (e: PointerEvent) => {
      const [x, y] = toNdc(e);
      if (uniforms.uFall.value < 0.05 && !reduce) shared.uShock.value.set(x, y, uniforms.uTime.value);
      const target = e.target instanceof Element ? e.target : null;
      if (orbit.on && uniforms.uLand.value > 0.5 && e.pointerType !== "touch" && !target?.closest(INTERACTIVE)) {
        orbit.drag = true;
        orbit.lastX = e.clientX;
      }
    };
    const onUp = (e: PointerEvent) => {
      orbit.drag = false;
      // Touch/pen have no hover: once lifted (or cancelled), stop repelling at the last point.
      if (e.pointerType !== "mouse") mouseOn = 0;
    };
    const onLeave = () => {
      mouseOn = 0;
      orbit.drag = false;
    };
    const onResize = () => {
      if (!started) return start(); // a 0x0 mount builds once the viewport has a size
      size();
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resampleName, 150);
      onScroll(); // setSize clears the canvas: draw again even if idle
    };
    addEventListener("pointermove", onMove);
    addEventListener("pointerdown", onDown);
    addEventListener("pointerup", onUp);
    addEventListener("pointercancel", onUp);
    addEventListener("blur", onLeave);
    document.documentElement.addEventListener("pointerleave", onLeave);
    addEventListener("resize", onResize);

    // Render budget: stop drawing while the tab is hidden, or while the field sits fully dimmed
    // behind the solid lower sections and nothing has scrolled for a second.
    // The gate's frame id is the only run state: one chain at most, whatever the event order.
    let started = false;
    let lastScroll = performance.now();
    const gate = createLoopGate((now) => loop(now), requestAnimationFrame, cancelAnimationFrame);
    const pause = () => gate.pause();
    const resume = () => {
      if (disposed || !started || document.hidden) return;
      if (gate.resume()) last = performance.now(); // no dt jump in uTime after a pause
    };
    const onScroll = () => {
      lastScroll = performance.now();
      resume();
    };
    const onVisibility = () => {
      if (document.hidden) pause();
      else {
        lastScroll = performance.now(); // draw at least a second before idling again
        resume();
      }
    };
    addEventListener("scroll", onScroll, { passive: true });
    const onTheme = () => {
      applyPalette(readTheme());
      if (!started) return;
      renderer.render(scene, camera); // synchronous: the view-transition snapshot is already new
      onScroll(); // wake an idle loop for one budgeted second
    };
    const themeObserver = new MutationObserver(onTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    document.addEventListener("visibilitychange", onVisibility);

    const applyCamera = () => {
      const c = composeCam(cam, orbit.dth, uniforms.uLand.value);
      camera.position.set(...camPosition(c));
      camera.lookAt(c.tx, c.ty, c.tz);
      camera.updateMatrixWorld();
    };

    const v = new THREE.Vector3();
    const handle: FieldHandle = {
      uniforms,
      cam,
      view,
      running: () => gate.running(),
      peakScreen(i) {
        const p = peaks[i];
        if (!p) return { x: 0, y: 0, visible: false };
        v.set(p.x, heightAt(p.x, p.z, peaks, uniforms.uTime.value) + 0.28, p.z).project(camera);
        const visible = v.z < 1 && Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1;
        return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight, visible };
      },
      stats: () => ({
        orbitDth: orbit.dth,
        terrainVisible: terrain.visible,
        theme,
        clear: "#" + renderer.getClearColor(clearTmp).getHexString(),
      }),
      setOrbitEnabled(on) {
        orbit.on = on;
        if (!on) {
          orbit.drag = false;
          orbit.vel = 0;
        }
      },
    };

    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
      last = now;
      if (!reduce) uniforms.uTime.value += dt;
      const m = uniforms.uMouse.value;
      m.x += (mouseTarget.x - m.x) * 0.25;
      m.y += (mouseTarget.y - m.y) * 0.25;
      m.z += (mouseOn - m.z) * 0.1;
      const land = uniforms.uLand.value;
      if (orbit.on && !orbit.drag && land > 0.5) {
        stepOrbit(orbit, dt, !reduce && uniforms.uSel.value < 0);
      } else if (land <= 1e-4 && !orbit.drag) {
        // Back at the hero: the offset no longer shows (composeCam scales it by uLand), so drop it.
        orbit.dth = 0;
        orbit.vel = 0;
      }
      // Skip the terrain while it can't be seen (before landing, or fully dimmed).
      terrain.visible = land > 0.001 && uniforms.uDim.value < 0.999;
      applyCamera();
      applyZoom();
      applyView();
      renderer.render(scene, camera);
      if (shouldIdle(uniforms.uDim.value, now - lastScroll)) pause();
    };

    const fontsReady = async () => {
      const css = getComputedStyle(document.body).getPropertyValue("--font-inter-tight").trim();
      if (css) family = css;
      try {
        await document.fonts.load(`800 200px ${family}`);
      } catch {
        /* sample with the fallback font */
      }
    };

    // Build only once fonts are loaded and the viewport has a size: a hidden tab/pane can
    // mount at 0x0, and sampling the name then would leave nothing to condense into.
    let fontsLoaded = false;
    const start = () => {
      if (started || disposed || !fontsLoaded) return;
      if (innerWidth <= 0 || innerHeight <= 0 || host.clientWidth <= 0 || host.clientHeight <= 0) return;
      started = true;
      ro.disconnect();
      size();
      buildPoints();
      resume(); // stays stopped while hidden; visibilitychange starts it
      if (reduce) uniforms.uEvidence.value = 1;
      else gsap.to(uniforms.uEvidence, { value: 1, duration: 2.2, ease: "expo.out" });
      cbs.current.onReady(handle);
    };
    const ro = new ResizeObserver(start);
    ro.observe(host);
    fontsReady().then(() => {
      fontsLoaded = true;
      start();
    });

    return () => {
      disposed = true;
      ro.disconnect();
      themeObserver.disconnect();
      gate.pause();
      removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      clearTimeout(resizeTimer);
      gsap.killTweensOf(uniforms.uEvidence);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      removeEventListener("pointercancel", onUp);
      removeEventListener("blur", onLeave);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      removeEventListener("resize", onResize);
      terrainGeo.dispose();
      terrainMat.dispose();
      pointsGeo.dispose();
      pointsMat.dispose();
      renderer.forceContextLoss();
      renderer.dispose();
      canvas.remove();
      if (window.__field === handle) delete window.__field;
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" style={{ position: "absolute", inset: 0 }} />;
}
