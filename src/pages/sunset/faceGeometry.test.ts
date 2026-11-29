import { describe, expect, it } from "vitest";
import { dot, scale, sunsetGeometry, type Vec3 } from "../../lib/astro";
import {
  blendCamera,
  faceCameraDeg,
  projectedAngleDeg,
  setPoint,
  tangentSquare,
  TRUE_ANGLE_TOL_DEG,
} from "./faceGeometry";
import { camera } from "./render/skyGeometry";
import { add } from "./zoomGeometry";

const CASES = [
  [0, 0],
  [0, 23.44],
  [51, 23.44],
  [51, 0],
  [51, -23.44],
  [70, 0],
  [65, 23.44],
  [65, -23.44],
] as const;

function point(latDeg: number, declDeg: number) {
  const g = sunsetGeometry(latDeg, declDeg);
  const sp = setPoint(latDeg, declDeg, g);
  if (g.state !== "ok" || !sp) throw new Error("no sunset");
  return { g, sp };
}

describe("setPoint", () => {
  it("is undefined without a sunset", () => {
    expect(setPoint(70, 23.44, sunsetGeometry(70, 23.44))).toBeUndefined();
    expect(setPoint(70, -23.44, sunsetGeometry(70, -23.44))).toBeUndefined();
  });

  it("lies on the horizon with both directions in the tangent plane", () => {
    for (const [lat, decl] of CASES) {
      const { sp } = point(lat, decl);
      expect(sp.p0[2]).toBeCloseTo(0, 9);
      expect(dot(sp.p0, sp.tPath)).toBeCloseTo(0, 9);
      expect(dot(sp.p0, sp.tHorizon)).toBeCloseTo(0, 9);
      expect(Math.abs(sp.tHorizon[2])).toBe(0);
      expect(sp.tPath[2]).toBeLessThan(0); // setting: the path goes down
      expect(dot(sp.tPath, sp.tHorizon)).toBeGreaterThanOrEqual(-1e-12); // 90° at φ = δ = 0
    }
  });
});

describe("faceCameraDeg / blendCamera", () => {
  it("sits opposite the setting azimuth at elevation 0", () => {
    expect(faceCameraDeg(270)).toEqual({ azDeg: 90, elDeg: 0 });
    expect(faceCameraDeg(309)).toEqual({ azDeg: 129, elDeg: 0 });
    expect(faceCameraDeg(200).azDeg).toBe(20);
  });

  it("looks along the direction of the setting point", () => {
    for (const [lat, decl] of CASES) {
      const { g, sp } = point(lat, decl);
      if (g.state !== "ok") continue;
      const c = faceCameraDeg(g.azSetDeg);
      expect(dot(camera(c.azDeg, c.elDeg).f, sp.p0)).toBeCloseTo(1, 9);
    }
  });

  it("blends the short way round", () => {
    expect(blendCamera({ azDeg: 350, elDeg: 20 }, { azDeg: 10, elDeg: 0 }, 0.5)).toEqual({
      azDeg: 360,
      elDeg: 10,
    });
    expect(blendCamera({ azDeg: 208, elDeg: 20 }, { azDeg: 129, elDeg: 0 }, 1)).toEqual({
      azDeg: 129,
      elDeg: 0,
    });
    expect(blendCamera({ azDeg: 208, elDeg: 20 }, { azDeg: 129, elDeg: 0 }, 0)).toEqual({
      azDeg: 208,
      elDeg: 20,
    });
  });
});

describe("projectedAngleDeg", () => {
  it("equals γ when the camera faces the setting point", () => {
    for (const [lat, decl] of CASES) {
      const { g, sp } = point(lat, decl);
      if (g.state !== "ok") continue;
      const c = faceCameraDeg(g.azSetDeg);
      const a = projectedAngleDeg(camera(c.azDeg, c.elDeg), sp.tPath, sp.tHorizon);
      expect(a).toBeDefined();
      expect(Math.abs((a ?? NaN) - g.gammaDeg)).toBeLessThan(1e-6);
    }
  });

  it("differs from γ when seen at a slant (the default camera)", () => {
    const { g, sp } = point(51, 23.44);
    if (g.state !== "ok") throw new Error("no sunset");
    const a = projectedAngleDeg(camera(208, 20), sp.tPath, sp.tHorizon) ?? NaN;
    expect(Math.abs(a - g.gammaDeg)).toBeGreaterThan(5);
  });

  it("is the same seen from above and from below the face-on view", () => {
    const { g, sp } = point(51, 23.44);
    if (g.state !== "ok") throw new Error("no sunset");
    const face = faceCameraDeg(g.azSetDeg);
    for (const off of [20, 35, 50]) {
      // Tilting the camera up or down by the same angle foreshortens alike.
      const up = projectedAngleDeg(camera(face.azDeg, off), sp.tPath, sp.tHorizon);
      const down = projectedAngleDeg(camera(face.azDeg, -off), sp.tPath, sp.tHorizon);
      expect(up).toBeDefined();
      expect(up ?? NaN).toBeCloseTo(down ?? NaN, 9);
      expect(Math.abs((up ?? NaN) - g.gammaDeg)).toBeGreaterThan(TRUE_ANGLE_TOL_DEG);
    }
  });

  it("does not depend on the order of the two directions", () => {
    const { sp } = point(51, 23.44);
    const cam = camera(160, 35);
    expect(projectedAngleDeg(cam, sp.tPath, sp.tHorizon)).toBeCloseTo(
      projectedAngleDeg(cam, sp.tHorizon, sp.tPath) ?? NaN,
      12,
    );
  });

  it("is undefined when a direction points straight at the camera", () => {
    const { sp } = point(51, 0); // horizon tangent points due north
    const fromNorth = camera(0, 0); // looks south along it
    expect(projectedAngleDeg(fromNorth, sp.tPath, sp.tHorizon)).toBeUndefined();
  });
});

describe("tangentSquare", () => {
  it("is a square of side 2·half in the tangent plane, centred on p₀", () => {
    const { sp } = point(51, 23.44);
    const [a, b, c, d] = tangentSquare(sp, 0.1);
    const sub = (p: Vec3, q: Vec3): Vec3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    const len = (v: Vec3): number => Math.hypot(...v);
    expect(len(sub(b, a))).toBeCloseTo(0.2, 12);
    expect(len(sub(d, a))).toBeCloseTo(0.2, 12);
    expect(dot(sub(b, a), sub(d, a))).toBeCloseTo(0, 12);
    for (const p of [a, b, c, d]) expect(dot(sub(p, sp.p0), sp.p0)).toBeCloseTo(0, 12);
    expect(len(sub(scale(add(a, c), 0.5), sp.p0))).toBeCloseTo(0, 12);
  });
});
