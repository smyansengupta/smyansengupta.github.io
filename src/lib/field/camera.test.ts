import { describe, it, expect } from "vitest";
import * as THREE from "three";
import {
  FOV, HERO_CAM, ORBIT_AUTO_RATE, ORBIT_DECAY, OVERVIEW_CAM, camPosition, composeCam, focusCam, heroUnproject, stepOrbit,
} from "./camera";

describe("camPosition", () => {
  it("hero framing is level, r in front of the target on +z", () => {
    const [x, y, z] = camPosition(HERO_CAM);
    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(3);
    expect(z).toBeCloseTo(12);
  });
  it("th rotates around y, ph raises elevation", () => {
    const side = camPosition({ ...HERO_CAM, th: Math.PI / 2 });
    expect(side[0]).toBeCloseTo(12);
    expect(side[2]).toBeCloseTo(0);
    const top = camPosition({ ...HERO_CAM, ph: Math.PI / 2 });
    expect(top[1]).toBeCloseTo(15);
    expect(top[2]).toBeCloseTo(0);
  });
  it("is offset by the target", () => {
    const p = camPosition({ th: 0, ph: 0, r: 5, tx: 1, ty: 2, tz: 3 });
    expect(p).toEqual([1, 2, 8]);
  });
});

describe("heroUnproject", () => {
  it("screen centre maps to the target on z=0", () => {
    const [x, y] = heroUnproject(720, 450, 1440, 900);
    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(3);
  });
  it("round-trips through a three.js hero camera", () => {
    const W = 1440, H = 900;
    const cam = new THREE.PerspectiveCamera(FOV, W / H, 0.1, 100);
    cam.position.set(...camPosition(HERO_CAM));
    cam.lookAt(HERO_CAM.tx, HERO_CAM.ty, HERO_CAM.tz);
    cam.updateMatrixWorld();
    for (const [px, py] of [[0, 0], [100, 700], [1300, 250]]) {
      const [x, y] = heroUnproject(px, py, W, H);
      const v = new THREE.Vector3(x, y, 0).project(cam);
      expect((v.x * 0.5 + 0.5) * W).toBeCloseTo(px, 3);
      expect((-v.y * 0.5 + 0.5) * H).toBeCloseTo(py, 3);
    }
  });
});

describe("focusCam", () => {
  it("frames the peak and keeps the current azimuth", () => {
    const c = focusCam({ x: 2, z: -3, a: 2, g: 1 }, { ...OVERVIEW_CAM, th: 1.3 });
    expect(c.th).toBe(1.3);
    expect(c.ph).toBe(0.79);
    expect(c.r).toBe(8.5);
    // Target on the summit, so it sits at screen centre (moved beside the card via the view shift).
    expect(c.tx).toBeCloseTo(2);
    expect(c.ty).toBeCloseTo(2);
    expect(c.tz).toBeCloseTo(-3);
  });
  it("does not mutate the current state", () => {
    const cur = { ...OVERVIEW_CAM };
    focusCam({ x: 1, z: 1, a: 1, g: 1 }, cur);
    expect(cur).toEqual(OVERVIEW_CAM);
  });
});

describe("composeCam", () => {
  it("ignores the orbit offset at the hero (land 0), so the name reads straight on", () => {
    const c = composeCam(HERO_CAM, 2.7, 0);
    expect(c).toEqual(HERO_CAM);
    expect(camPosition(c)[0]).toBeCloseTo(0);
  });
  it("applies the full offset once landed and scales it in between", () => {
    expect(composeCam(OVERVIEW_CAM, 1, 1).th).toBeCloseTo(OVERVIEW_CAM.th + 1);
    expect(composeCam(OVERVIEW_CAM, 1, 0.5).th).toBeCloseTo(OVERVIEW_CAM.th + 0.5);
  });
  it("does not mutate the input", () => {
    const cur = { ...OVERVIEW_CAM };
    composeCam(cur, 1, 1);
    expect(cur).toEqual(OVERVIEW_CAM);
  });
});

describe("stepOrbit", () => {
  it("matches the old per-frame update at 60 Hz", () => {
    const o = { dth: 0, vel: 0.1 };
    stepOrbit(o, 1 / 60, true);
    expect(o.dth).toBeCloseTo(0.1 + ORBIT_AUTO_RATE / 60);
    expect(o.vel).toBeCloseTo(0.1 * ORBIT_DECAY);
  });
  it("is frame-rate independent: 120 Hz spins no faster than 60 Hz", () => {
    const a = { dth: 0, vel: 0.05 };
    const b = { dth: 0, vel: 0.05 };
    for (let i = 0; i < 60; i++) stepOrbit(a, 1 / 60, true);
    for (let i = 0; i < 120; i++) stepOrbit(b, 1 / 120, true);
    expect(b.dth).toBeCloseTo(a.dth, 6);
    expect(b.vel).toBeCloseTo(a.vel, 6);
  });
  it("does nothing for dt <= 0", () => {
    const o = { dth: 1, vel: 0.2 };
    stepOrbit(o, 0, true);
    stepOrbit(o, -1, true);
    expect(o).toEqual({ dth: 1, vel: 0.2 });
  });
});
