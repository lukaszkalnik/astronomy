import { describe, expect, it } from "vitest";
import {
  cartesianToEcliptic,
  cross,
  dot,
  earthHeliocentricAu,
  earthOrientation,
  findLunarPhase,
  length,
  LUNAR_PHASE_DEG,
  moonGeocentricAu,
  normalize,
  scale,
  sub,
  sunEcliptic,
  type Vec3,
} from "../../lib/astro";
import { sceneScale } from "./scale";
import { earthOrbitAu, moonOrbitAu, moonPhaseAt, sceneLayout } from "./scene";

const T0 = Date.UTC(2026, 5, 21, 12);
const SPACE = sceneScale(0);
const TRUE = sceneScale(1);

const angleDeg = (a: Vec3, b: Vec3): number =>
  (Math.acos(Math.max(-1, Math.min(1, dot(normalize(a), normalize(b))))) * 180) / Math.PI;

describe("sceneLayout", () => {
  it("puts the Earth at its true heliocentric position, opposite the Sun's longitude", () => {
    const { earthAu } = sceneLayout(T0, SPACE);
    expect(earthAu).toEqual(earthHeliocentricAu(T0));
    const lon = cartesianToEcliptic(earthAu).lonDeg;
    expect(lon).toBeCloseTo((sunEcliptic(T0).lonDeg + 180) % 360, 9);
    // June solstice: the Sun at ecliptic longitude ≈ 90°, so the Earth at ≈ 270°.
    expect(lon).toBeGreaterThan(269);
    expect(lon).toBeLessThan(271);
  });

  it("keeps the Moon's true direction from the Earth and stretches only its distance", () => {
    for (const sc of [SPACE, sceneScale(0.5), TRUE]) {
      const l = sceneLayout(T0, sc);
      const geo = moonGeocentricAu(T0);
      expect(length(cross(normalize(l.moonFromEarthAu), normalize(geo)))).toBeLessThan(1e-12);
      expect(dot(l.moonFromEarthAu, geo)).toBeGreaterThan(0);
      expect(length(l.moonFromEarthAu)).toBeCloseTo(length(geo) * sc.factors.moonDistance, 12);
      expect(length(sub(l.moonAu, l.earthAu))).toBeCloseTo(length(l.moonFromEarthAu), 12);
    }
  });

  it("uses the Earth's orientation from the astronomy core", () => {
    expect(sceneLayout(T0, SPACE).earthToEcliptic).toEqual(earthOrientation(T0).earthToEcliptic);
  });

  it("shows the new moon between the Earth and the Sun", () => {
    const t = findLunarPhase(T0, LUNAR_PHASE_DEG.new, 1);
    for (const sc of [SPACE, TRUE]) {
      const l = sceneLayout(t, sc);
      // Towards the Sun (within the Moon's orbital inclination of 5.1°) …
      expect(angleDeg(l.moonFromEarthAu, scale(l.earthAu, -1))).toBeLessThan(5.3);
      // … and closer to it than the Earth.
      expect(length(l.moonAu)).toBeLessThan(length(l.earthAu));
    }
    expect(moonPhaseAt(t)).toBe("new");
  });

  it("shows the full moon behind the Earth, away from the Sun", () => {
    const t = findLunarPhase(T0, LUNAR_PHASE_DEG.full, 1);
    for (const sc of [SPACE, TRUE]) {
      const l = sceneLayout(t, sc);
      expect(angleDeg(l.moonFromEarthAu, l.earthAu)).toBeLessThan(5.3);
      expect(length(l.moonAu)).toBeGreaterThan(length(l.earthAu));
    }
    expect(moonPhaseAt(t)).toBe("full");
  });

  it("names the quarters", () => {
    expect(moonPhaseAt(findLunarPhase(T0, LUNAR_PHASE_DEG.firstQuarter, 1))).toBe("firstQuarter");
    expect(moonPhaseAt(findLunarPhase(T0, LUNAR_PHASE_DEG.lastQuarter, 1))).toBe("lastQuarter");
  });
});

describe("orbits", () => {
  it("the Earth's orbit starts at the Earth and stays between perihelion and aphelion", () => {
    const pts = earthOrbitAu(T0, 120);
    expect(pts).toHaveLength(120);
    expect(pts[0]).toEqual(earthHeliocentricAu(T0));
    for (const p of pts) {
      expect(length(p)).toBeGreaterThan(0.983);
      expect(length(p)).toBeLessThan(1.017);
      expect(Math.abs(p[2])).toBeLessThan(1e-3);
    }
  });

  it("the Moon's orbit starts at the Moon and goes once around the Earth", () => {
    const pts = moonOrbitAu(T0, 96, SPACE);
    expect(pts).toHaveLength(96);
    expect(pts[0]).toEqual(sceneLayout(T0, SPACE).moonFromEarthAu);
    // One full turn: the summed longitude steps make 360° (within one step).
    let turned = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = cartesianToEcliptic(pts[i - 1] ?? [1, 0, 0]).lonDeg;
      const b = cartesianToEcliptic(pts[i] ?? [1, 0, 0]).lonDeg;
      turned += (((b - a) % 360) + 360) % 360;
    }
    expect(turned).toBeGreaterThan(340);
    expect(turned).toBeLessThan(380);
  });
});
