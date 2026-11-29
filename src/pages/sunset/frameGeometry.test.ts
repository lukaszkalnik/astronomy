import { describe, expect, it } from "vitest";
import { dot, sunVector, type Vec3 } from "../../lib/astro";
import {
  behindEarth,
  blendCameras,
  earthAxis,
  framedCamera,
  framedView,
  rotateAbout,
  SUN_TILT_DEFAULT_DEG,
  sunFrameCamera,
  sunFrameTurnDeg,
  sunFrameWeight,
} from "./frameGeometry";
import type { Camera } from "./render/skyGeometry";
import { camera } from "./render/skyGeometry";
import { EARTH_CENTRE, zoomView } from "./zoomGeometry";

/** Screen position (in sphere radii, before scaling) of a point. */
function screen(f: ReturnType<typeof framedCamera>, v: Vec3): [number, number] {
  return [dot(v, f.cam.r) - f.ox, dot(v, f.cam.u) - f.oy];
}

describe("rotateAbout", () => {
  it("turns by the right-hand rule and keeps the axis", () => {
    const z: Vec3 = [0, 0, 1];
    const v = rotateAbout(z, 90, [1, 0, 0]);
    expect(v[0]).toBeCloseTo(0, 12);
    expect(v[1]).toBeCloseTo(1, 12);
    expect(rotateAbout(z, 33, z)).toEqual([0, 0, 1]);
  });
});

describe("sunFrameWeight", () => {
  it("is the frame when zoomed out and 0 in 'Your sky'", () => {
    expect(sunFrameWeight(1, 0)).toBe(1);
    expect(sunFrameWeight(1, 1)).toBe(0);
    expect(sunFrameWeight(0, 0)).toBe(0);
    expect(sunFrameWeight(0.5, 0)).toBe(0.5);
    const mid = sunFrameWeight(1, 0.5);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
  });
});

describe("framedCamera", () => {
  const cam = camera(270, 12);
  const view = zoomView(0);

  it("is the plain camera in the Earth frame", () => {
    const f = framedCamera(cam, view.target, earthAxis(51), sunFrameTurnDeg(0, 75));
    expect(f.cam).toBe(cam);
    expect(f.ox).toBeCloseTo(dot(view.target, cam.r), 12);
    expect(f.oy).toBeCloseTo(dot(view.target, cam.u), 12);
  });

  it("keeps the sunlight direction and the Earth's centre fixed on screen in the Sun frame", () => {
    for (const [lat, decl] of [
      [51, 23.44],
      [0, 0],
      [69.7, -23.44],
    ] as const) {
      const axis = earthAxis(lat);
      const target = framedView(view, 1).target;
      const atNoon = framedCamera(cam, target, axis, sunFrameTurnDeg(1, 0));
      const sunNoon = sunVector(lat, decl, 0);
      const ref: [number, number] = [dot(sunNoon, atNoon.cam.r), dot(sunNoon, atNoon.cam.u)];
      const centre = screen(atNoon, EARTH_CENTRE);
      for (const H of [-170, -90, -30, 15, 60, 120, 179]) {
        const f = framedCamera(cam, target, axis, sunFrameTurnDeg(1, H));
        const s = sunVector(lat, decl, H);
        expect(dot(s, f.cam.r)).toBeCloseTo(ref[0], 9);
        expect(dot(s, f.cam.u)).toBeCloseTo(ref[1], 9);
        const c = screen(f, EARTH_CENTRE);
        expect(c[0]).toBeCloseTo(centre[0], 9);
        expect(c[1]).toBeCloseTo(centre[1], 9);
      }
    }
  });

  it("carries the observer round the Earth in the Sun frame", () => {
    const target = framedView(view, 1).target;
    const axis = earthAxis(51);
    const a = screen(framedCamera(cam, target, axis, sunFrameTurnDeg(1, 0)), [0, 0, 0]);
    const b = screen(framedCamera(cam, target, axis, sunFrameTurnDeg(1, 90)), [0, 0, 0]);
    expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeGreaterThan(1);
  });

  it("shows the same picture in both frames at local noon", () => {
    const axis = earthAxis(51);
    const earth = framedCamera(cam, view.target, axis, 0);
    const sun = framedCamera(cam, view.target, axis, sunFrameTurnDeg(1, 0));
    expect(sun.cam).toEqual(earth.cam);
  });
});

describe("framedView", () => {
  it("is the zoom's view at weight 0 and the whole Earth at 1", () => {
    const v = zoomView(0.3);
    expect(framedView(v, 0)).toBe(v);
    const full = framedView(v, 1);
    expect(full.target).toEqual(EARTH_CENTRE);
    expect(full.viewRadius).toBeCloseTo(3.2, 12);
  });
});

describe("behindEarth", () => {
  it("is false seen from above the observer and true from below", () => {
    expect(behindEarth(camera(270, 20))).toBe(false);
    expect(behindEarth(camera(270, -20))).toBe(true);
  });

  it("follows the observer round the Earth in the Sun frame", () => {
    const axis = earthAxis(51);
    const cam = camera(270, 12);
    const states = [0, 60, 120, 180, -120, -60].map((H) =>
      behindEarth(framedCamera(cam, EARTH_CENTRE, axis, sunFrameTurnDeg(1, H)).cam),
    );
    expect(states).toContain(true);
    expect(states).toContain(false);
  });
});

/** Largest deviation of a camera basis from orthonormal and right-handed (r = f × u, u = r × f). */
function basisError(c: Camera): number {
  const crossV = (a: Vec3, b: Vec3): Vec3 => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const diff = (a: Vec3, b: Vec3): number =>
    Math.max(...a.map((x, i) => Math.abs(x - (b[i] ?? 0))));
  return Math.max(
    Math.abs(dot(c.r, c.r) - 1),
    Math.abs(dot(c.u, c.u) - 1),
    Math.abs(dot(c.f, c.f) - 1),
    Math.abs(dot(c.r, c.u)),
    diff(crossV(c.f, c.u), c.r),
    diff(crossV(c.r, c.f), c.u),
  );
}

describe("sunFrameCamera (task 0034)", () => {
  const cases = [
    [51, 23.44],
    [51, -23.44],
    [0, 0],
    [69.7, 10],
  ] as const;

  it("shows the sunlight running horizontally to the right at every hour angle and tilt", () => {
    for (const [lat, decl] of cases) {
      const axis = earthAxis(lat);
      for (const tilt of [0, SUN_TILT_DEFAULT_DEG, -45, 70]) {
        const base = sunFrameCamera(lat, decl, tilt);
        expect(basisError(base)).toBeLessThan(1e-12);
        for (const H of [-150, -40, 0, 75, 179]) {
          const { cam } = framedCamera(base, EARTH_CENTRE, axis, sunFrameTurnDeg(1, H));
          const s = sunVector(lat, decl, H);
          // The Sun lies straight to the left: its rays run to the right.
          expect(dot(s, cam.r)).toBeCloseTo(-1, 9);
          expect(dot(s, cam.u)).toBeCloseTo(0, 9);
        }
      }
    }
  });

  it("puts the Earth's axis in the screen plane, north up, leaning by δ towards the Sun", () => {
    for (const [lat, decl] of cases) {
      const axis = earthAxis(lat);
      const cam = sunFrameCamera(lat, decl, 0);
      expect(dot(axis, cam.f)).toBeCloseTo(0, 12);
      expect(dot(axis, cam.u)).toBeCloseTo(Math.cos((decl * Math.PI) / 180), 12);
      // Positive δ: the north pole leans to the left, towards the Sun.
      expect(dot(axis, cam.r)).toBeCloseTo(-Math.sin((decl * Math.PI) / 180), 12);
    }
  });

  it("looks from the north side for a positive tilt", () => {
    const axis = earthAxis(51);
    expect(dot(axis, sunFrameCamera(51, 0, 30).f)).toBeLessThan(0);
    expect(dot(axis, sunFrameCamera(51, 0, -30).f)).toBeGreaterThan(0);
  });
});

describe("blendCameras", () => {
  const a = camera(208, 20);
  const b = sunFrameCamera(51, 23.44, SUN_TILT_DEFAULT_DEG);

  it("is `a` at 0 and `b` at 1", () => {
    expect(blendCameras(a, b, 0)).toBe(a);
    expect(blendCameras(a, b, 1)).toBe(b);
    const nearB = blendCameras(a, b, 1 - 1e-9);
    expect(nearB.r[0]).toBeCloseTo(b.r[0], 6);
    expect(nearB.u[2]).toBeCloseTo(b.u[2], 6);
    expect(nearB.f[1]).toBeCloseTo(b.f[1], 6);
  });

  it("stays a camera basis in between and turns steadily", () => {
    let prev = a;
    for (let k = 0.1; k < 1; k += 0.1) {
      const c = blendCameras(a, b, k);
      expect(basisError(c)).toBeLessThan(1e-9);
      expect(dot(c.f, prev.f)).toBeGreaterThan(0.9);
      prev = c;
    }
  });

  it("handles a half turn", () => {
    // `a` turned by 180° about its up vector.
    const to: Camera = { r: scale3(a.r, -1), u: a.u, f: scale3(a.f, -1) };
    expect(basisError(blendCameras(a, to, 0.5))).toBeLessThan(1e-9);
    const end = blendCameras(a, to, 1 - 1e-9);
    expect(end.r[0]).toBeCloseTo(to.r[0], 6);
    expect(end.f[1]).toBeCloseTo(to.f[1], 6);
  });
});

function scale3(v: Vec3, k: number): Vec3 {
  return [v[0] * k, v[1] * k, v[2] * k];
}
