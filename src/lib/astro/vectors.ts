/**
 * Sun, Earth and Moon as 3D vectors in the ecliptic frame of date: right-handed,
 * x towards the March equinox (λ = 0°), z towards the ecliptic north pole,
 * y towards λ = 90°. Lengths in astronomical units (AU). Pure functions.
 */

import { normDeg, RAD_PER_DEG as R } from "./angles";
import { AU_KM, EARTH_RADIUS_KM } from "./bodies";
import { moonEcliptic } from "./moon";
import { sunEcliptic, type EclipticPosition } from "./sun";
import { scale, type Vec3 } from "./vec3";

/** Ecliptic longitude / latitude (degrees) and distance → Cartesian vector (same length unit). */
export function eclipticToCartesian(ecl: EclipticPosition, dist: number): Vec3 {
  const l = ecl.lonDeg * R;
  const b = ecl.latDeg * R;
  return [dist * Math.cos(b) * Math.cos(l), dist * Math.cos(b) * Math.sin(l), dist * Math.sin(b)];
}

/** Inverse of `eclipticToCartesian`: longitude [0, 360), latitude and length of `v`. */
export function cartesianToEcliptic(v: Vec3): EclipticPosition & { dist: number } {
  const dist = Math.hypot(v[0], v[1], v[2]);
  return {
    lonDeg: normDeg(Math.atan2(v[1], v[0]) / R),
    latDeg: dist === 0 ? 0 : Math.asin(v[2] / dist) / R,
    dist,
  };
}

/** Earth radii → AU. */
export const AU_PER_EARTH_RADIUS = EARTH_RADIUS_KM / AU_KM;

/** Geocentric position of the Sun at `tMs`, AU. */
export function sunGeocentricAu(tMs: number): Vec3 {
  const sun = sunEcliptic(tMs);
  return eclipticToCartesian(sun, sun.distAu);
}

/**
 * Position of the Earth's centre relative to the Sun's centre at `tMs`, AU:
 * the negated geocentric Sun vector (Schlyter's Sun model, ≈ 0.01°).
 */
export function earthHeliocentricAu(tMs: number): Vec3 {
  return scale(sunGeocentricAu(tMs), -1);
}

/** Position of the Moon's centre relative to the Earth's centre at `tMs`, AU (≈ 0.05°, ≈ 0.1 %). */
export function moonGeocentricAu(tMs: number): Vec3 {
  const moon = moonEcliptic(tMs);
  return eclipticToCartesian(moon, moon.distEarthRadii * AU_PER_EARTH_RADIUS);
}
