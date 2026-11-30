/**
 * Directions of the stars in the ecliptic frame of date (vectors.ts), for
 * the night sky of the 3D model (task 0036). A star's J2000 right ascension
 * and declination are turned into ecliptic coordinates of J2000, then its
 * longitude is advanced by the general precession (50.29″ a year, Meeus,
 * *Astronomical Algorithms*, ch. 21) – the ecliptic itself moves by under
 * 0.5″ a year, far below the model accuracy (~0.5°). Aberration (≤ 20″),
 * nutation and proper motion are left out. Pure functions.
 */

import { RAD_PER_DEG as R } from "./angles";
import type { BrightStar } from "./brightStars";
import { OBLIQUITY_J2000_DEG } from "./obliquity";
import { MS_PER_DAY } from "./time";
import type { Vec3 } from "./vec3";

/** General precession in ecliptic longitude, degrees per Julian year (50.29″). */
export const PRECESSION_DEG_PER_YEAR = 50.29 / 3600;

/** J2000.0 (2000-01-01 12:00 TT ≈ UTC at this accuracy) in Unix ms. */
const J2000_MS = Date.UTC(2000, 0, 1, 12);
const MS_PER_JULIAN_YEAR = 365.25 * MS_PER_DAY;

/**
 * Unit vector towards a star of J2000 right ascension `raDeg` and
 * declination `decDeg` at `tMs`, in the ecliptic frame of date.
 */
export function starDirection(raDeg: number, decDeg: number, tMs: number): Vec3 {
  const a = raDeg * R;
  const d = decDeg * R;
  const e = OBLIQUITY_J2000_DEG * R;
  // Equatorial J2000 → ecliptic J2000: rotate by −ε about the equinox direction.
  const x = Math.cos(d) * Math.cos(a);
  const ye = Math.cos(d) * Math.sin(a);
  const ze = Math.sin(d);
  const y = ye * Math.cos(e) + ze * Math.sin(e);
  const z = -ye * Math.sin(e) + ze * Math.cos(e);
  // Precession: the equinox moves back along the ecliptic, so longitudes grow.
  const p = ((tMs - J2000_MS) / MS_PER_JULIAN_YEAR) * PRECESSION_DEG_PER_YEAR * R;
  return [x * Math.cos(p) - y * Math.sin(p), x * Math.sin(p) + y * Math.cos(p), z];
}

/** `starDirection` for a catalogue entry (brightStars.ts). */
export function brightStarDirection(star: BrightStar, tMs: number): Vec3 {
  return starDirection(star[0], star[1], tMs);
}
