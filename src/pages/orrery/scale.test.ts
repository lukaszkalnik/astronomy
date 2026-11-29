import { describe, expect, it } from "vitest";
import {
  EARTH_RADIUS_AU,
  isTrueScale,
  MOON_RADIUS_AU,
  SCHEMATIC_BODY_FACTOR,
  SCHEMATIC_FROM_AU,
  SCHEMATIC_MOON_DISTANCE_FACTOR,
  SCHEMATIC_SUN_FACTOR,
  scaleBlendForDistance,
  scaleForCamera,
  sceneScale,
  SUN_RADIUS_AU,
  TRUE_WITHIN_AU,
} from "./scale";

/** Moon's mean distance from the Earth, AU (384 400 km). */
const MOON_DIST_AU = 384_400 / 149_597_870.7;
/** Closest approach of the Moon to the Earth (perigee ≈ 356 400 km) and the Earth to the Sun (0.983 AU). */
const MOON_PERIGEE_AU = 356_400 / 149_597_870.7;
const EARTH_PERIHELION_AU = 0.983;

const STEPS = Array.from({ length: 101 }, (_, i) => i / 100);

describe("sceneScale", () => {
  it("uses the schematic factors at s = 0", () => {
    const sc = sceneScale(0);
    expect(sc.factors).toEqual({
      sun: SCHEMATIC_SUN_FACTOR,
      body: SCHEMATIC_BODY_FACTOR,
      moonDistance: SCHEMATIC_MOON_DISTANCE_FACTOR,
    });
    expect(sc.sunRadiusAu).toBeCloseTo(SUN_RADIUS_AU * SCHEMATIC_SUN_FACTOR, 12);
    expect(isTrueScale(sc)).toBe(false);
  });

  it("uses true sizes at s = 1", () => {
    const sc = sceneScale(1);
    expect(sc.factors).toEqual({ sun: 1, body: 1, moonDistance: 1 });
    expect(sc.sunRadiusAu).toBe(SUN_RADIUS_AU);
    expect(sc.earthRadiusAu).toBe(EARTH_RADIUS_AU);
    expect(sc.moonRadiusAu).toBe(MOON_RADIUS_AU);
    expect(isTrueScale(sc)).toBe(true);
  });

  it("clamps s to [0, 1]", () => {
    expect(sceneScale(-3).s).toBe(0);
    expect(sceneScale(7).s).toBe(1);
    expect(sceneScale(Number.NaN).s).toBe(0);
  });

  it("shrinks every factor monotonically from s = 0 to s = 1", () => {
    for (let i = 1; i < STEPS.length; i++) {
      const a = sceneScale(STEPS[i - 1] ?? 0).factors;
      const b = sceneScale(STEPS[i] ?? 0).factors;
      expect(b.sun).toBeLessThan(a.sun);
      expect(b.body).toBeLessThan(a.body);
      expect(b.moonDistance).toBeLessThan(a.moonDistance);
    }
  });

  it("keeps the Moon clearly outside the Earth at every blend", () => {
    for (const s of STEPS) {
      const sc = sceneScale(s);
      const gap = MOON_PERIGEE_AU * sc.factors.moonDistance - sc.earthRadiusAu - sc.moonRadiusAu;
      // At least two Earth radii of space between the surfaces.
      expect(gap).toBeGreaterThan(2 * sc.earthRadiusAu);
    }
  });

  it("never puts the Moon's orbit inside the Sun", () => {
    for (const s of STEPS) {
      const sc = sceneScale(s);
      const moonOrbitOuter = MOON_DIST_AU * 1.06 * sc.factors.moonDistance + sc.moonRadiusAu;
      expect(EARTH_PERIHELION_AU - moonOrbitOuter).toBeGreaterThan(2 * sc.sunRadiusAu);
    }
  });
});

describe("scaleBlendForDistance", () => {
  it("is 0 far away, 1 close to the target and log-linear between", () => {
    expect(scaleBlendForDistance(3)).toBe(0);
    expect(scaleBlendForDistance(SCHEMATIC_FROM_AU)).toBe(0);
    expect(scaleBlendForDistance(TRUE_WITHIN_AU)).toBe(1);
    expect(scaleBlendForDistance(1e-6)).toBe(1);
    const mid = Math.sqrt(SCHEMATIC_FROM_AU * TRUE_WITHIN_AU);
    expect(scaleBlendForDistance(mid)).toBeCloseTo(0.5, 12);
    expect(scaleBlendForDistance(Number.NaN)).toBe(0);
  });

  it("grows monotonically as the camera comes closer", () => {
    let prev = -1;
    for (let d = 1; d > 1e-4; d *= 0.8) {
      const s = scaleBlendForDistance(d);
      expect(s).toBeGreaterThanOrEqual(prev);
      prev = s;
    }
    expect(prev).toBe(1);
  });

  it("drives the scene's sizes through scaleForCamera", () => {
    expect(scaleForCamera({ distance: 2.6 }).s).toBe(0);
    expect(scaleForCamera({ distance: 0.0001 }).s).toBe(1);
    expect(scaleForCamera({ distance: 0.001 }).s).toBeLessThan(1);
  });
});
