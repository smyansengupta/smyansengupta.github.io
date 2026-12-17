import { describe, it, expect } from "vitest";
import * as THREE from "three";
import { FOV, HERO_CAM, OVERVIEW_CAM, camPosition, focusCam, heroUnproject } from "./camera";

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
