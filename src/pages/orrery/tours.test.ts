import { describe, expect, it } from "vitest";
import {
  dot,
  earthHeliocentricAu,
  normalize,
  observerFrame,
  sunMoonPosition,
} from "../../lib/astro";
import { cameraOffsetWorld, cameraTargetAu, systemViewCamera } from "./camera";
import { createState } from "./state";
import { parseTour, standOnEarthView, TOUR_KEYS, tourView } from "./tours";
import { onSurface } from "./view";

const st = createState(Date.UTC(2026, 2, 20, 12), false);

describe("tours (task 0030)", () => {
  it("parses only known keys", () => {
    expect(parseTour("month")).toBe("month");
    expect(parseTour("<img src=x>")).toBeNull();
    expect(parseTour(undefined)).toBeNull();
  });

  it("each tour lets time run at a fitting speed", () => {
    const speeds = TOUR_KEYS.map((k) => tourView(k, st, 1.6).speed);
    expect(speeds).toEqual(["hour", "hour", "day", "week", "month"]);
  });

  it("day, month and nodes look at the Earth; the year shows the whole system", () => {
    for (const key of ["day", "month", "nodes"] as const) {
      const { view } = tourView(key, st, 1.6);
      expect(view.descent).toBe(0);
      const target = cameraTargetAu(view.orbit.distance, earthHeliocentricAu(st.tMs));
      expect(target).toEqual(earthHeliocentricAu(st.tMs));
    }
    expect(tourView("month", st, 1.6).view.orbit.elevationDeg).toBe(80);
    expect(Math.abs(tourView("nodes", st, 1.6).view.orbit.elevationDeg)).toBeLessThan(5);
    expect(tourView("year", st, 1.6).view.orbit).toEqual(systemViewCamera(1.6));
  });

  it("the day seen from the side: 90° from the Sun's direction", () => {
    const { view } = tourView("day", st, 1.6);
    const [x, y] = earthHeliocentricAu(st.tMs);
    const sunwardDeg = (Math.atan2(-y, -x) * 180) / Math.PI;
    const diff = (((view.orbit.azimuthDeg - sunwardDeg) % 360) + 360) % 360;
    expect(diff).toBeCloseTo(270, 6);
  });

  it("the day: at sunrise the observer faces the camera (the morning side is in front)", () => {
    for (const [latDeg, lonDeg] of [
      [50.94, 6.96],
      [-33.87, 151.21],
    ] as const) {
      // Sunrise on 27 March 2026: the first minute with the Sun's centre above the horizon.
      let t = Date.UTC(2026, 2, 26, 12);
      while (sunMoonPosition(t, latDeg, lonDeg).sun.altDeg > 0) t += 60_000;
      while (sunMoonPosition(t, latDeg, lonDeg).sun.altDeg <= 0) t += 60_000;
      const s = { ...st, tMs: t, location: { latDeg, lonDeg } };
      const cam = cameraOffsetWorld(tourView("day", s, 1.6).view.orbit);
      const up = observerFrame(t, latDeg, lonDeg).up;
      expect(dot(up, normalize(cam))).toBeGreaterThan(0.3);
    }
  });

  it("the day from the ground stands on the Earth", () => {
    const { view } = tourView("dayGround", st, 1.6);
    expect(onSurface(view)).toBe(true);
    expect(view).toEqual(standOnEarthView(st, 1.6));
  });
});
