import { describe, expect, it } from "vitest";
import { MAX_DISTANCE_AU, MIN_DISTANCE_AU, SYSTEM_VIEW } from "./camera";
import {
  clampView,
  DEFAULT_LOOK,
  DESCENT_FLIGHT_WEIGHT,
  DESCENT_ZOOM_E,
  flightDepth,
  interpolateView,
  lookAfterDrag,
  MAX_ZOOM_DEPTH,
  orbitView,
  surfaceView,
  SURFACE_FOV_MAX_DEG,
  SURFACE_FOV_MIN_DEG,
  TAKE_OFF_PULL_E,
  viewAfterKey,
  viewAtDepth,
  viewsClose,
  zoomDepth,
  zoomView,
  zoomWithDetent,
  type SurfaceLook,
  type ViewState,
} from "./view";

const LANDING: SurfaceLook = { lookAzDeg: 123, lookAltDeg: 25, fovDeg: SURFACE_FOV_MAX_DEG };
const near = orbitView({ distance: MIN_DISTANCE_AU, azimuthDeg: 30, elevationDeg: 10 });

describe("zoom path: orbit → descent → field of view", () => {
  it("zooms the orbit distance first", () => {
    const v = zoomView(orbitView(SYSTEM_VIEW), 0.5, LANDING);
    expect(v.orbit.distance).toBeCloseTo(SYSTEM_VIEW.distance / 2, 9);
    expect(v.descent).toBe(0);
  });

  it("goes on into the descent below the closest distance, with the landing look", () => {
    const v = zoomView(near, Math.exp(-DESCENT_ZOOM_E / 2), LANDING);
    expect(v.descent).toBeCloseTo(0.5, 9);
    expect(v.orbit).toEqual(near.orbit);
    expect(v.look).toEqual(LANDING);
  });

  it("splits one zoom step across the boundaries", () => {
    const v0 = orbitView({ ...near.orbit, distance: MIN_DISTANCE_AU * Math.E });
    // e² in: one e-fold reaches the closest distance, one more is half the descent.
    const v = zoomView(v0, Math.exp(-2), LANDING);
    expect(v.descent).toBeCloseTo(1 / DESCENT_ZOOM_E, 9);
    expect(v.orbit.distance).toBe(MIN_DISTANCE_AU);
  });

  it("narrows the field of view once on the surface and keeps the look", () => {
    const s = surfaceView(near.orbit, { ...LANDING, lookAzDeg: 10 });
    const v = zoomView(s, 0.5, DEFAULT_LOOK);
    expect(v.descent).toBe(1);
    expect(v.look.fovDeg).toBeCloseTo(SURFACE_FOV_MAX_DEG / 2, 9);
    expect(v.look.lookAzDeg).toBe(10);
    expect(zoomView(s, 1e-9, DEFAULT_LOOK).look.fovDeg).toBeCloseTo(SURFACE_FOV_MIN_DEG, 9);
  });

  it("zooming out runs the same path back", () => {
    const s = zoomView(surfaceView(near.orbit, LANDING), 0.25, LANDING);
    const back = zoomView(s, 4 * Math.exp(DESCENT_ZOOM_E) * 3, LANDING);
    expect(back.descent).toBe(0);
    expect(back.orbit.distance).toBeCloseTo(MIN_DISTANCE_AU * 3, 12);
    expect(back.orbit.azimuthDeg).toBe(near.orbit.azimuthDeg);
  });

  it("is monotonic in depth and clamped at both ends", () => {
    let prev = -1;
    for (let d = -1; d <= MAX_ZOOM_DEPTH + 1; d += 0.25) {
      const depth = zoomDepth(viewAtDepth(near, d, LANDING));
      expect(depth).toBeGreaterThanOrEqual(prev - 1e-9);
      prev = depth;
    }
    expect(viewAtDepth(near, -5, LANDING).orbit.distance).toBeCloseTo(MAX_DISTANCE_AU, 9);
    expect(zoomDepth(viewAtDepth(near, 99, LANDING))).toBeCloseTo(MAX_ZOOM_DEPTH, 9);
  });

  it("ignores invalid factors", () => {
    for (const f of [0, -1, NaN, 1]) expect(zoomView(near, f, LANDING)).toBe(near);
  });
});

describe("clampView", () => {
  it("keeps descent in [0, 1], the orbit close and the view wide while descending", () => {
    const v = clampView({
      orbit: SYSTEM_VIEW,
      descent: 0.3,
      look: { lookAzDeg: -90, lookAltDeg: 120, fovDeg: 5 },
    });
    expect(v.orbit.distance).toBe(MIN_DISTANCE_AU);
    expect(v.look).toEqual({ lookAzDeg: 270, lookAltDeg: 90, fovDeg: SURFACE_FOV_MAX_DEG });
    expect(clampView({ ...v, descent: NaN }).descent).toBe(0);
    expect(clampView({ ...v, descent: 7 }).descent).toBe(1);
    const bad = clampView({
      orbit: SYSTEM_VIEW,
      descent: 1,
      look: { lookAzDeg: NaN, lookAltDeg: Infinity, fovDeg: NaN },
    });
    expect(bad.look).toEqual(DEFAULT_LOOK);
  });
});

describe("lookAfterDrag and keys", () => {
  it("lets the sky follow the finger", () => {
    const look = { lookAzDeg: 180, lookAltDeg: 20, fovDeg: 60 };
    // 100 px right on a 600 px high 60° view = 10°: the view turns left.
    expect(lookAfterDrag(look, 100, 0, 0.1).lookAzDeg).toBeCloseTo(170, 9);
    expect(lookAfterDrag(look, 0, 100, 0.1).lookAltDeg).toBeCloseTo(30, 9);
    expect(lookAfterDrag(look, 0, -9999, 0.1).lookAltDeg).toBe(-10);
    expect(lookAfterDrag(look, 0, 9999, 0.1).lookAltDeg).toBe(90);
  });

  it("turns the look on the surface, the orbit above it, and zooms along the path", () => {
    const s = surfaceView(near.orbit, {
      lookAzDeg: 180,
      lookAltDeg: 20,
      fovDeg: SURFACE_FOV_MAX_DEG,
    });
    expect(viewAfterKey(s, "ArrowLeft", LANDING)?.look.lookAzDeg).toBe(175);
    expect(viewAfterKey(s, "ArrowUp", LANDING)?.look.lookAltDeg).toBe(25);
    const narrow = { ...s, look: { ...s.look, fovDeg: 8 } };
    expect(viewAfterKey(narrow, "ArrowRight", LANDING)?.look.lookAzDeg).toBe(181);
    expect(viewAfterKey(near, "ArrowLeft", LANDING)?.orbit.azimuthDeg).toBe(35);
    expect(viewAfterKey(near, "+", LANDING)?.descent).toBeGreaterThan(0);
    expect(viewAfterKey(s, "-", LANDING)?.descent).toBeLessThan(1);
    expect(viewAfterKey(s, "a", LANDING)).toBeNull();
    expect(viewAfterKey(near, "Enter", LANDING)).toBeNull();
  });
});

describe("interpolateView (preset flights)", () => {
  const sys = orbitView(SYSTEM_VIEW);
  const surface = surfaceView({ ...SYSTEM_VIEW, azimuthDeg: 80 }, LANDING);

  it("starts and ends at the presets", () => {
    expect(viewsClose(interpolateView(sys, surface, 0), sys)).toBe(true);
    expect(interpolateView(sys, surface, 1)).toBe(surface);
  });

  it("first approaches the Earth, then descends, with the target's look", () => {
    const mid: ViewState[] = [0.25, 0.5, 0.75, 0.95].map((u) => interpolateView(sys, surface, u));
    expect(mid[0]?.descent).toBe(0);
    expect(mid[3]?.descent).toBeGreaterThan(0);
    for (const v of mid) if (v.descent > 0) expect(v.look).toEqual(LANDING);
    const depths = mid.map(zoomDepth);
    expect([...depths].sort((a, b) => a - b)).toEqual(depths);
  });

  it("takes off with the start's look", () => {
    const v = interpolateView(surface, sys, 0.1);
    expect(v.descent).toBeGreaterThan(0);
    expect(v.look).toEqual(LANDING);
  });

  it("turns the look the short way round between two surface views", () => {
    const a = surfaceView(SYSTEM_VIEW, { lookAzDeg: 350, lookAltDeg: 10, fovDeg: 70 });
    const b = surfaceView(SYSTEM_VIEW, { lookAzDeg: 10, lookAltDeg: 30, fovDeg: 70 });
    const v = interpolateView(a, b, 0.5);
    expect(v.look.lookAzDeg).toBeCloseTo(0, 6);
    expect(v.look.lookAltDeg).toBeCloseTo(20, 6);
  });
});

describe("viewsClose", () => {
  it("compares the look only below the orbit", () => {
    const other = { ...near, look: { ...near.look, lookAzDeg: 99 } };
    expect(viewsClose(near, other)).toBe(true);
    const s = surfaceView(near.orbit, LANDING);
    expect(viewsClose(s, { ...s, look: { ...s.look, lookAzDeg: 99 } })).toBe(false);
  });
});

describe("take-off detent (task 0039)", () => {
  const ground = surfaceView(near.orbit, LANDING);
  const notch = 1 / 0.95 ** 3; // one wheel notch out

  it("a few notches out only pull against the ground", () => {
    let r = { view: ground, pull: 0 };
    for (let i = 0; i < 4; i++) r = zoomWithDetent(r.view, notch, LANDING, r.pull);
    expect(r.view.descent).toBe(1);
    expect(r.view.look.fovDeg).toBe(SURFACE_FOV_MAX_DEG);
    expect(r.pull).toBeCloseTo(4 * Math.log(notch), 9);
  });

  it("zoom beyond the pull lifts the camera by the excess only", () => {
    const r = zoomWithDetent(ground, Math.exp(TAKE_OFF_PULL_E + 0.2), LANDING, 0);
    expect(r.pull).toBe(0);
    expect(r.view.descent).toBeCloseTo(1 - 0.2 / DESCENT_ZOOM_E, 9);
  });

  it("zooming in first releases the pull", () => {
    const pulled = zoomWithDetent(ground, Math.exp(0.5), LANDING, 0);
    const back = zoomWithDetent(pulled.view, Math.exp(-0.3), LANDING, pulled.pull);
    expect(back.pull).toBeCloseTo(0.2, 9);
    const deeper = zoomWithDetent(back.view, Math.exp(-0.5), LANDING, back.pull);
    expect(deeper.pull).toBe(0);
    expect(deeper.view.look.fovDeg).toBeCloseTo(SURFACE_FOV_MAX_DEG * Math.exp(-0.3), 6);
  });

  it("a narrow view zooms out to the widest view, then pulls", () => {
    const narrow = surfaceView(near.orbit, { ...LANDING, fovDeg: SURFACE_FOV_MAX_DEG / Math.E });
    const r = zoomWithDetent(narrow, Math.exp(1.3), LANDING, 0);
    expect(r.view.look.fovDeg).toBeCloseTo(SURFACE_FOV_MAX_DEG, 9);
    expect(r.pull).toBeCloseTo(0.3, 9);
  });

  it("works as plain zoom away from the ground", () => {
    const r = zoomWithDetent(near, 0.5, LANDING, 0.3);
    expect(r).toEqual({ view: zoomView(near, 0.5, LANDING), pull: 0 });
  });
});

describe("flight depth (task 0039)", () => {
  it("stretches the descent and is continuous and increasing", () => {
    const orbitEnd = zoomDepth(near);
    expect(flightDepth(orbitEnd)).toBeCloseTo(orbitEnd, 9);
    expect(flightDepth(orbitEnd + DESCENT_ZOOM_E) - flightDepth(orbitEnd)).toBeCloseTo(
      DESCENT_ZOOM_E * DESCENT_FLIGHT_WEIGHT,
      9,
    );
    let last = -1;
    for (let d = 0; d <= MAX_ZOOM_DEPTH; d += 0.05) {
      expect(flightDepth(d)).toBeGreaterThan(last);
      last = flightDepth(d);
    }
  });

  it("a flight to the ground spends a good part of its time in the descent", () => {
    const from = orbitView({ distance: 0.3, azimuthDeg: 30, elevationDeg: 10 });
    const to = surfaceView(near.orbit, LANDING);
    const steps = 100;
    let descending = 0;
    for (let i = 0; i <= steps; i++) {
      const v = interpolateView(from, to, i / steps);
      if (v.descent > 0 && v.descent < 1) descending++;
    }
    expect(descending / steps).toBeGreaterThan(0.4);
  });
});
