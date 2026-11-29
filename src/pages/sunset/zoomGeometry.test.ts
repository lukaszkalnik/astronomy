import { describe, expect, it } from "vitest";
import { dot, normalize, scale, type Vec3 } from "../../lib/astro";
import {
  add,
  basisPerpendicular,
  EARTH_CENTRE,
  EARTH_RADIUS,
  hiddenByGlobe,
  sunRays,
  circleDirs,
  flyStep,
  nightOutline,
  smoothstep,
  zoomLayers,
  zoomCamera,
  zoomView,
} from "./zoomGeometry";

const len = (v: Vec3): number => Math.hypot(...v);

describe("smoothstep", () => {
  it("clamps and eases", () => {
    expect(smoothstep(0, 1, -1)).toBe(0);
    expect(smoothstep(0, 1, 2)).toBe(1);
    expect(smoothstep(0, 1, 0.5)).toBeCloseTo(0.5);
    expect(smoothstep(0.2, 0.6, 0.3)).toBeLessThan(0.25);
  });
});

describe("zoomView", () => {
  it("is exactly today's sky view at s = 1", () => {
    const v = zoomView(1);
    expect(v.viewRadius).toBe(1);
    expect(v.target).toEqual([0, 0, 0]);
  });

  it("shows the whole Earth at s = 0", () => {
    const v = zoomView(0);
    expect(v.viewRadius).toBeCloseTo(2.6);
    expect(v.target[2]).toBeCloseTo(-1.7);
  });

  it("zooms in monotonically", () => {
    let prev = Infinity;
    for (let s = 0; s <= 1.0001; s += 0.05) {
      const r = zoomView(s).viewRadius;
      expect(r).toBeLessThanOrEqual(prev);
      prev = r;
    }
  });
});

describe("zoomLayers", () => {
  it("is 0 or 1 at both ends", () => {
    expect(zoomLayers(1)).toEqual({
      earth: 0,
      earthLabels: 0,
      bubble: 0,
      skyLabels: 1,
      compass: 1,
      belowHorizon: 1,
    });
    expect(zoomLayers(0)).toEqual({
      earth: 1,
      earthLabels: 1,
      bubble: 1,
      skyLabels: 0,
      compass: 0,
      belowHorizon: 0,
    });
  });
});

describe("flyStep", () => {
  it("approaches the target and snaps when close", () => {
    const a = flyStep(0, 1, 0.1);
    expect(a).toBeGreaterThan(0);
    expect(a).toBeLessThan(1);
    expect(flyStep(0.999, 1, 0.016)).toBe(1);
    expect(flyStep(0.5, 0, 0.1)).toBeLessThan(0.5);
  });
});

describe("circleDirs / basisPerpendicular", () => {
  it("gives unit vectors perpendicular to the normal", () => {
    const n: Vec3 = [0, Math.cos(0.9), Math.sin(0.9)];
    const [e1, e2] = basisPerpendicular(n);
    expect(dot(e1, n)).toBeCloseTo(0);
    expect(dot(e2, n)).toBeCloseTo(0);
    expect(dot(e1, e2)).toBeCloseTo(0);
    for (const d of circleDirs(n, 12)) {
      expect(len(d)).toBeCloseTo(1);
      expect(dot(d, n)).toBeCloseTo(0);
    }
    const [z1] = basisPerpendicular([0, 0, 1]);
    expect(dot(z1, [0, 0, 1])).toBeCloseTo(0);
  });
});

describe("nightOutline", () => {
  const forward: Vec3 = [0, -1, 0]; // camera looks north → south (towards −y)

  it("is empty when the Sun is behind the camera and full when behind the Earth", () => {
    expect(nightOutline([0, 1, 0], forward).kind).toBe("none");
    expect(nightOutline([0, -1, 0], forward).kind).toBe("full");
  });

  it("outlines the half facing away from the Sun, on the camera side", () => {
    const sun: Vec3 = [1, 0, 0]; // Sun to the east, seen from the side
    const o = nightOutline(sun, forward, 24);
    expect(o.kind).toBe("part");
    if (o.kind !== "part") return;
    for (const d of o.dirs) {
      expect(len(d)).toBeCloseTo(1);
      expect(dot(d, sun)).toBeLessThanOrEqual(1e-9); // never on the day side
      expect(dot(d, [0, 1, 0])).toBeGreaterThanOrEqual(-1e-9); // never behind
    }
  });
});

describe("zoomCamera", () => {
  it("keeps the user's camera at s = 1 and turns it to a side view at s = 0", () => {
    expect(zoomCamera(208, 20, 1)).toEqual({ azDeg: 208, elDeg: 20 });
    expect(zoomCamera(208, 20, 0)).toEqual({ azDeg: 270, elDeg: 12 });
  });
});

describe("hiddenByGlobe (orthographic view)", () => {
  const toCam: Vec3 = [0, -1, 0]; // camera on the −y side
  const C = EARTH_CENTRE;
  const R = EARTH_RADIUS;
  it("hides points straight behind the globe, not beside or in front of it", () => {
    expect(hiddenByGlobe([C[0], C[1] + 2 * R, C[2]], toCam)).toBe(true);
    expect(hiddenByGlobe([C[0] + 1.2 * R, C[1] + 2 * R, C[2]], toCam)).toBe(false);
    expect(hiddenByGlobe([C[0], C[1] - 2 * R, C[2]], toCam)).toBe(false);
  });
  it("hides the back hemisphere of the surface", () => {
    expect(hiddenByGlobe([C[0], C[1] + R, C[2]], toCam)).toBe(true);
    expect(hiddenByGlobe([C[0], C[1] - R, C[2]], toCam)).toBe(false);
  });
});

describe("sunRays", () => {
  const toCam: Vec3 = [0, -1, 0];
  it("aims every ray at a visible point of the lit side when the Sun is beside the view", () => {
    const sun: Vec3 = [1, 0, 0];
    const rays = sunRays(sun, toCam);
    expect(rays).toHaveLength(3);
    for (const r of rays) {
      expect(r.endVisible).toBe(true);
      const n = add(r.end, scale(EARTH_CENTRE, -1));
      expect(Math.hypot(...n)).toBeCloseTo(EARTH_RADIUS);
      expect(dot(n, sun)).toBeGreaterThan(0); // day side
      // parallel to the sunlight
      const d = add(r.start, scale(r.end, -1));
      expect(dot(normalize(d), sun)).toBeCloseTo(1);
    }
  });
  it("marks ray ends hidden when the Sun is behind the globe", () => {
    const rays = sunRays(normalize([0.45, 0.85, 0.3]), toCam);
    expect(rays.some((r) => !r.endVisible)).toBe(true);
  });
  it("draws no rays when the light comes along the line of sight", () => {
    expect(sunRays([0, -1, 0], toCam)).toEqual([]);
    expect(sunRays([0, 1, 0], toCam)).toEqual([]);
  });
});
