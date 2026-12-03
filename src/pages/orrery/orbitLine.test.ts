import { describe, expect, it } from "vitest";
import { dot, earthHeliocentricAu, length, observerFrame, sub, type Vec3 } from "../../lib/astro";
import { systemViewCamera } from "./camera";
import { distanceToLinePx, pointToPx } from "./labelSpots";
import {
  ORBIT_FADE_FROM,
  ORBIT_FADE_TO,
  ORBIT_MIN_AHEAD_AU,
  orbitAlpha,
  orbitFade,
  orbitInFront,
} from "./orbitLine";
import { viewPose } from "./pose";
import { EARTH_RADIUS_AU, scaleForCamera } from "./scale";
import { earthOrbitAu, sceneLayout } from "./scene";
import { createState } from "./state";
import { tourView } from "./tours";
import { orbitView } from "./view";

/** The renderer's sampling of the Earth's orbit (render/renderer.ts). */
const EARTH_ORBIT_POINTS = 360;
const CIRCLE: Vec3[] = Array.from({ length: 36 }, (_, k) => {
  const a = (k / 36) * 2 * Math.PI;
  return [Math.cos(a), Math.sin(a), 0];
});
const NO_FADE = { fromAu: 1e9, toAu: 2e9 };

describe("orbitAlpha", () => {
  it("is 1 up to the fade's start, 0 from its end, smooth in between", () => {
    const fade = orbitFade(0.01);
    expect(fade).toEqual({ fromAu: ORBIT_FADE_FROM * 0.01, toAu: ORBIT_FADE_TO * 0.01 });
    expect(orbitAlpha(0, fade)).toBe(1);
    expect(orbitAlpha(fade.fromAu, fade)).toBe(1);
    expect(orbitAlpha((fade.fromAu + fade.toAu) / 2, fade)).toBeCloseTo(0.5, 9);
    expect(orbitAlpha(fade.toAu, fade)).toBe(0);
    expect(orbitAlpha(10, fade)).toBe(0);
  });
});

describe("orbitInFront", () => {
  it("returns a loop wholly in front as one closed polyline", () => {
    const parts = orbitInFront(CIRCLE, [0, 0, 5], [0, 0, -1], NO_FADE);
    expect(parts).toHaveLength(1);
    expect(parts[0]?.map((q) => q.p)).toEqual([...CIRCLE, CIRCLE[0]]);
    expect(parts[0]?.every((q) => q.alpha === 1)).toBe(true);
    expect(orbitInFront([], [0, 0, 5], [0, 0, -1], NO_FADE)).toEqual([]);
  });

  it("drops a loop wholly behind the camera", () => {
    expect(orbitInFront(CIRCLE, [0, 0, 5], [0, 0, 1], NO_FADE)).toEqual([]);
  });

  it("cuts the loop just in front of a camera standing on it, along the original segments", () => {
    // Camera a little above the circle at (1, 0), looking along it (+y).
    const eye: Vec3 = [1, 0, 0.01];
    const forward: Vec3 = [0, 1, 0];
    const parts = orbitInFront(CIRCLE, eye, forward, NO_FADE);
    expect(parts).toHaveLength(1);
    const part = parts[0] ?? [];
    for (const q of part) {
      expect(dot(sub(q.p, eye), forward)).toBeGreaterThanOrEqual(ORBIT_MIN_AHEAD_AU - 1e-12);
    }
    const first = part[0]?.p ?? eye;
    const last = part.at(-1)?.p ?? eye;
    expect(dot(sub(first, eye), forward)).toBeCloseTo(ORBIT_MIN_AHEAD_AU, 12);
    expect(dot(sub(last, eye), forward)).toBeCloseTo(ORBIT_MIN_AHEAD_AU, 12);
    // Both ends lie on the circle's chords next to the camera (radius between cos 5° and 1).
    for (const p of [first, last]) {
      expect(length(p)).toBeLessThanOrEqual(1 + 1e-12);
      expect(length(p)).toBeGreaterThan(Math.cos(Math.PI / 36));
    }
    // The half of the circle with y > 0 (18 points less the one at the camera) lies in between.
    expect(part).toHaveLength(17 + 2);
  });

  it("keeps the points' opacity with their distance from the camera", () => {
    const parts = orbitInFront(CIRCLE, [0, 0, 5], [0, 0, -1], { fromAu: 4, toAu: 6 });
    const near = parts[0]?.[0];
    expect(near?.alpha).toBeCloseTo(orbitAlpha(Math.hypot(1, 5), { fromAu: 4, toAu: 6 }), 12);
  });
});

describe("the Earth's orbit near the Earth (task 0046)", () => {
  it("the sampled orbit passes through the Earth every day of the year (within its true radius)", () => {
    const t0 = Date.UTC(2026, 0, 1);
    for (let d = 0; d < 366; d += 0.37) {
      const t = t0 + d * 86_400_000;
      const earth = earthHeliocentricAu(t);
      const pts = earthOrbitAu(t, EARTH_ORBIT_POINTS);
      let best = Infinity;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i] ?? earth;
        const b = pts[(i + 1) % pts.length] ?? earth;
        const ab = sub(b, a);
        const s = Math.min(1, Math.max(0, dot(sub(earth, a), ab) / dot(ab, ab)));
        best = Math.min(
          best,
          length(sub(earth, [a[0] + s * ab[0], a[1] + s * ab[1], a[2] + s * ab[2]])),
        );
      }
      expect(best).toBeLessThan(EARTH_RADIUS_AU);
    }
  });

  it("in the “one day” close-up, the drawn line runs through the Earth, out to both sides of it", () => {
    const t = Date.parse("2026-09-23T10:23Z");
    const st = createState(t, true);
    const aspect = 1.79;
    const vp = { w: 1152, h: 643 };
    const { view } = tourView("day", st, aspect);
    const earth = earthHeliocentricAu(t);
    const pose = viewPose(view, earth, observerFrame(t, 50.94, 6.96), aspect);
    const parts = orbitInFront(
      earthOrbitAu(t, EARTH_ORBIT_POINTS),
      pose.positionAu,
      pose.forward,
      orbitFade(view.orbit.distance),
    );
    expect(parts).toHaveLength(1);
    // Only the visible part counts (opacity > 0.5); each straight segment subdivided, so the
    // projected points follow the drawn line also where its end is far off screen.
    const part = (parts[0] ?? []).filter((q) => q.alpha > 0.5);
    const px = part.flatMap((q, i) => {
      const next = part[i + 1]?.p ?? q.p;
      return Array.from({ length: 50 }, (_, k): Vec3 => {
        const f = k / 50;
        return [
          q.p[0] + f * (next[0] - q.p[0]),
          q.p[1] + f * (next[1] - q.p[1]),
          q.p[2] + f * (next[2] - q.p[2]),
        ];
      }).map((p) => pointToPx(pose, p, vp));
    });
    const earthPx = pointToPx(pose, earth, vp) ?? [0, 0];
    const sc = scaleForCamera(view.orbit);
    const radiusPx =
      (sc.earthRadiusAu / length(sub(sceneLayout(t, sc).earthAu, pose.positionAu))) *
      (vp.h / 2 / Math.tan((pose.fovDeg / 2) * (Math.PI / 180)));
    expect(distanceToLinePx(earthPx, px)).toBeLessThan(radiusPx / 4);
    // Out of the Earth's disc on both sides (above and below it on screen).
    const ys = px.flatMap((p) => (p ? [p[1]] : []));
    expect(Math.min(...ys)).toBeLessThan(earthPx[1] - radiusPx);
    expect(Math.max(...ys)).toBeGreaterThan(earthPx[1] + radiusPx);
  });

  it("whole system: nothing is cut or faded", () => {
    const t = Date.parse("2026-09-23T10:00Z");
    const view = orbitView(systemViewCamera(1.6));
    const pose = viewPose(view, earthHeliocentricAu(t), observerFrame(t, 50.94, 6.96), 1.6);
    const parts = orbitInFront(
      earthOrbitAu(t, EARTH_ORBIT_POINTS),
      pose.positionAu,
      pose.forward,
      orbitFade(view.orbit.distance),
    );
    expect(parts).toHaveLength(1);
    expect(parts[0]).toHaveLength(EARTH_ORBIT_POINTS + 1);
    expect(parts[0]?.every((q) => q.alpha === 1)).toBe(true);
  });
});
