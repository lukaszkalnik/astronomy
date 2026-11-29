import { describe, expect, it } from "vitest";
import { RAD_PER_DEG as R } from "./angles";
import { localSiderealTimeDeg } from "./coords";
import { earthOrientation, horizontalInFrame, observerFrame } from "./earthOrientation";
import { mulMat3Vec3 } from "./mat3";
import { obliquityDeg } from "./obliquity";
import { sunMoonPosition } from "./position";
import { cross, dot, length, sub } from "./vec3";
import {
  AU_PER_EARTH_RADIUS,
  cartesianToEcliptic,
  moonGeocentricAu,
  sunGeocentricAu,
} from "./vectors";

/** Great-circle distance between two alt/az directions, degrees. */
function separationDeg(
  a: { altDeg: number; azDeg: number },
  b: { altDeg: number; azDeg: number },
): number {
  const c =
    Math.sin(a.altDeg * R) * Math.sin(b.altDeg * R) +
    Math.cos(a.altDeg * R) * Math.cos(b.altDeg * R) * Math.cos((a.azDeg - b.azDeg) * R);
  return Math.acos(Math.min(1, c)) / R;
}

describe("earthOrientation", () => {
  const t = Date.parse("2026-06-21T08:24Z");
  const o = earthOrientation(t);

  it("axis is the North Pole of the rotation and tilted by ε towards λ = 90°", () => {
    const pole = mulMat3Vec3(o.earthToEcliptic, [0, 0, 1]);
    pole.forEach((c, i) => expect(c).toBeCloseTo(o.axis[i] ?? NaN, 12));
    expect(Math.acos(o.axis[2]) / R).toBeCloseTo(obliquityDeg(t), 10);
    const ecl = cartesianToEcliptic(o.axis);
    expect(ecl.lonDeg).toBeCloseTo(90, 10);
    expect(o.obliquityDeg).toBe(obliquityDeg(t));
  });

  it("prime meridian on the equator points to right ascension = GMST", () => {
    expect(o.rotationDeg).toBe(localSiderealTimeDeg(t, 0));
    const m = mulMat3Vec3(o.earthToEcliptic, [1, 0, 0]);
    // Back to equatorial: rotate by +ε about x.
    const e = obliquityDeg(t) * R;
    const y = m[1] * Math.cos(e) - m[2] * Math.sin(e);
    const z = m[1] * Math.sin(e) + m[2] * Math.cos(e);
    expect(z).toBeCloseTo(0, 12);
    const raDeg = (Math.atan2(y, m[0]) / R + 360) % 360;
    expect(raDeg).toBeCloseTo(o.rotationDeg, 9);
  });

  it("turns once per sidereal day, eastwards", () => {
    const siderealDayMs = 86_164_090.5;
    const later = earthOrientation(t + siderealDayMs / 4);
    const a = mulMat3Vec3(o.earthToEcliptic, [1, 0, 0]);
    const b = mulMat3Vec3(later.earthToEcliptic, [1, 0, 0]);
    expect(Math.acos(dot(a, b)) / R).toBeCloseTo(90, 3);
    // a × b points along the North Pole: counter-clockwise seen from above it.
    expect(dot(cross(a, b), o.axis)).toBeGreaterThan(0.99);
  });
});

describe("observerFrame", () => {
  const t = Date.parse("2026-03-20T06:00Z");

  it("is a right-handed orthonormal basis (east × north = up) on the surface", () => {
    for (const [lat, lon] of [
      [50.94, 6.96],
      [-33.87, 151.21],
      [0, -78.5],
      [90, 0],
      [-90, 45],
    ] as const) {
      const f = observerFrame(t, lat, lon);
      for (const v of [f.east, f.north, f.up]) expect(length(v)).toBeCloseTo(1, 12);
      expect(dot(f.east, f.north)).toBeCloseTo(0, 12);
      const c = cross(f.east, f.north);
      c.forEach((x, i) => expect(x).toBeCloseTo(f.up[i] ?? NaN, 12));
      expect(length(f.positionAu)).toBeCloseTo(AU_PER_EARTH_RADIUS, 15);
    }
  });

  it("the North Pole's zenith is the Earth's axis", () => {
    const f = observerFrame(t, 90, 0);
    f.up.forEach((x, i) => expect(x).toBeCloseTo(earthOrientation(t).axis[i] ?? NaN, 12));
  });

  it("horizontalInFrame: zenith, north and east directions", () => {
    const f = observerFrame(t, 50, 7);
    expect(horizontalInFrame(f, f.up).altDeg).toBeCloseTo(90, 6);
    const n = horizontalInFrame(f, f.north);
    expect(n.altDeg).toBeCloseTo(0, 10);
    expect(n.azDeg).toBeLessThan(360);
    expect(Math.min(n.azDeg, 360 - n.azDeg)).toBeCloseTo(0, 10);
    const e = horizontalInFrame(f, f.east);
    expect(e.azDeg).toBeCloseTo(90, 10);
    const w = horizontalInFrame(f, sub([0, 0, 0], f.east));
    expect(w.azDeg).toBeCloseTo(270, 10);
  });
});

/**
 * Key test of task 0026: the 3D vectors seen from the observer's frame give
 * the same sky as `sunMoonPosition()` (moon path page), within 0.05°. The Sun
 * is compared geocentrically (its parallax, 0.002°, is ignored by the page);
 * the Moon topocentrically (`moonGeocentric − observer position`).
 */
describe("consistency with sunMoonPosition (±0.05°)", () => {
  const CASES = [
    ["Köln, March equinox morning", "2026-03-20T06:00Z", 50.94, 6.96],
    ["Sydney, June solstice", "2026-06-21T02:00Z", -33.87, 151.21],
    ["Longyearbyen, polar day midnight", "2026-06-21T22:00Z", 78.22, 15.65],
    ["McMurdo, polar day", "2026-12-21T11:00Z", -77.85, 166.67],
    ["Quito, equator", "2026-09-23T17:00Z", -0.18, -78.47],
    ["Honolulu, west longitude", "2026-11-28T08:00Z", 21.31, -157.86],
    ["Cape Town, 2030", "2030-07-01T00:00Z", -33.92, 18.42],
    ["Köln, late 2026 evening", "2026-12-21T19:30Z", 50.94, 6.96],
  ] as const;

  it.each(CASES)("%s", (_, iso, latDeg, lonDeg) => {
    const tMs = Date.parse(iso);
    const ref = sunMoonPosition(tMs, latDeg, lonDeg);
    const f = observerFrame(tMs, latDeg, lonDeg);
    const sun = horizontalInFrame(f, sunGeocentricAu(tMs));
    const moon = horizontalInFrame(f, sub(moonGeocentricAu(tMs), f.positionAu));
    expect(separationDeg(sun, ref.sun)).toBeLessThan(0.05);
    expect(separationDeg(moon, ref.moon)).toBeLessThan(0.05);
    expect(Math.abs(moon.altDeg - ref.moon.altDeg)).toBeLessThan(0.05);
  });

  it("covers the Moon high in the sky and below the horizon", () => {
    const alts = CASES.map(
      ([, iso, lat, lon]) => sunMoonPosition(Date.parse(iso), lat, lon).moon.altDeg,
    );
    expect(Math.max(...alts)).toBeGreaterThan(40);
    expect(Math.min(...alts)).toBeLessThan(0);
  });
});
