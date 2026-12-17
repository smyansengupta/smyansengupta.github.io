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
import { FOV, HERO_CAM, camPosition, heroUnproject, type CamState } from "@/lib/field/camera";
import {
  COBALT, CORAL, INK, PAPER, POINTS_FRAG, POINTS_VERT, TERRAIN_FRAG, TERRAIN_VERT,
} from "@/lib/field/shaders";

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
  peakScreen(i: number): { x: number; y: number; visible: boolean };
  setOrbitEnabled(on: boolean): void;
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
    // A fresh canvas per mount: cleanup forces context loss, so a canvas is never reused.
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none";
    host.appendChild(canvas);
    const mobile = matchMedia("(max-width: 767px)").matches;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count = mobile ? 4000 : 9000;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    } catch {
      canvas.remove();
      cbs.current.onWebGLFail();
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));
    renderer.setClearColor(PAPER);

    let disposed = false;
    let raf = 0;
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
      uPaper: { value: new THREE.Color(PAPER) },
      uInk: { value: new THREE.Color(INK) },
      uCobalt: { value: new THREE.Color(COBALT) },
      uCoral: { value: new THREE.Color(CORAL) },
    };

    // Terrain: drawn first, never occludes the points.
    const terrainGeo = new THREE.PlaneGeometry(16, 16, 240, 240);
    terrainGeo.rotateX(-Math.PI / 2);
    const terrainMat = new THREE.ShaderMaterial({
      uniforms: shared, vertexShader: TERRAIN_VERT, fragmentShader: TERRAIN_FRAG, depthWrite: false,
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.renderOrder = 0;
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
      // Skip mobile URL-bar height jitter: only resample on width or large height changes.
      if (w === lastW && Math.abs(h - lastH) < lastH * 0.2) return;
      writeName(sampleScreen(w, h), w, h, attr.array as Float32Array);
      attr.needsUpdate = true;
    };

    const size = () => {
      const w = innerWidth, h = innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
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
    const onUp = () => {
      orbit.drag = false;
    };
    const onLeave = () => {
      mouseOn = 0;
      orbit.drag = false;
    };
    const onResize = () => {
      size();
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resampleName, 150);
    };
    addEventListener("pointermove", onMove);
    addEventListener("pointerdown", onDown);
    addEventListener("pointerup", onUp);
    addEventListener("blur", onLeave);
    document.documentElement.addEventListener("pointerleave", onLeave);
    addEventListener("resize", onResize);

    const applyCamera = () => {
      const c = { ...cam, th: cam.th + orbit.dth };
      camera.position.set(...camPosition(c));
      camera.lookAt(c.tx, c.ty, c.tz);
      camera.updateMatrixWorld();
    };

    const v = new THREE.Vector3();
    const handle: FieldHandle = {
      uniforms,
      cam,
      peakScreen(i) {
        const p = peaks[i];
        if (!p) return { x: 0, y: 0, visible: false };
        v.set(p.x, heightAt(p.x, p.z, peaks, uniforms.uTime.value) + 0.28, p.z).project(camera);
        const visible = v.z < 1 && Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1;
        return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight, visible };
      },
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
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!reduce) uniforms.uTime.value += dt;
      const m = uniforms.uMouse.value;
      m.x += (mouseTarget.x - m.x) * 0.25;
      m.y += (mouseTarget.y - m.y) * 0.25;
      m.z += (mouseOn - m.z) * 0.1;
      if (orbit.on && !orbit.drag && uniforms.uLand.value > 0.5) {
        orbit.dth += orbit.vel;
        orbit.vel *= 0.94;
        if (!reduce && uniforms.uSel.value < 0) orbit.dth += 0.0009;
      }
      applyCamera();
      renderer.render(scene, camera);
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

    fontsReady().then(() => {
      if (disposed) return;
      buildPoints();
      raf = requestAnimationFrame(loop);
      if (reduce) uniforms.uEvidence.value = 1;
      else gsap.to(uniforms.uEvidence, { value: 1, duration: 2.2, ease: "expo.out" });
      cbs.current.onReady(handle);
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      gsap.killTweensOf(uniforms.uEvidence);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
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
