/** Coordinate transforms: ecliptic → equatorial → horizontal. Pure functions. */

import { normDeg, RAD_PER_DEG as R } from "./angles";
import type { EclipticPosition } from "./sun";
import { julianDate } from "./time";

export interface Equatorial {
  /** Right ascension α, degrees [0, 360). */
  raDeg: number;
  /** Declination δ, degrees. */
  decDeg: number;
}

export interface Horizontal {
  /** Altitude above the (geometric) horizon, degrees. */
  altDeg: number;
  /** Azimuth in degrees from North, clockwise (N 0, E 90, S 180, W 270), [0, 360). */
  azDeg: number;
}

/** Rotate ecliptic coordinates about the equinox direction by the obliquity ε (degrees). */
export function eclipticToEquatorial(ecl: EclipticPosition, obliquityDeg: number): Equatorial {
  const l = ecl.lonDeg * R;
  const b = ecl.latDeg * R;
  const eps = obliquityDeg * R;
  const x = Math.cos(b) * Math.cos(l);
  const y = Math.cos(b) * Math.sin(l) * Math.cos(eps) - Math.sin(b) * Math.sin(eps);
  const z = Math.cos(b) * Math.sin(l) * Math.sin(eps) + Math.sin(b) * Math.cos(eps);
  return { raDeg: normDeg(Math.atan2(y, x) / R), decDeg: Math.asin(z) / R };
}

/**
 * Local (mean) sidereal time in degrees [0, 360) at longitude `lonDeg`
 * (east positive), from the GMST formula of Meeus, *Astronomical Algorithms*,
 * eq. 12.4 (without the tiny T² and T³ terms).
 */
export function localSiderealTimeDeg(tMs: number, lonDeg: number): number {
  return normDeg(280.46061837 + 360.98564736629 * (julianDate(tMs) - 2451545) + lonDeg);
}

/**
 * Equatorial → horizontal for an observer at latitude `latDeg` whose local
 * sidereal time is `lstDeg` (hour angle H = LST − α).
 */
export function equatorialToHorizontal(eq: Equatorial, latDeg: number, lstDeg: number): Horizontal {
  const h = (lstDeg - eq.raDeg) * R;
  const d = eq.decDeg * R;
  const p = latDeg * R;
  const altDeg = Math.asin(Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(h)) / R;
  const azDeg = normDeg(
    Math.atan2(
      -Math.cos(d) * Math.sin(h),
      Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.cos(h) * Math.sin(p),
    ) / R,
  );
  return { altDeg, azDeg };
}
