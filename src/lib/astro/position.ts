/** Sun and Moon as seen by an observer, plus the Moon's phase. Pure functions. */

import { normDeg, RAD_PER_DEG as R } from "./angles";
import {
  eclipticToEquatorial,
  equatorialToHorizontal,
  localSiderealTimeDeg,
  type Equatorial,
  type Horizontal,
} from "./coords";
import { moonEcliptic } from "./moon";
import { obliquityDeg } from "./obliquity";
import { planetGeocentric, type PlanetKey } from "./planets";
import { sunEcliptic } from "./sun";
import { cartesianToEcliptic } from "./vectors";

export interface BodyPosition extends Horizontal {
  /** Geocentric declination, degrees. */
  decDeg: number;
}

export interface SunMoonPosition {
  /** Geometric position (centre of the disc, no refraction). */
  sun: BodyPosition;
  /** Altitude corrected for topocentric parallax; no refraction. */
  moon: BodyPosition;
  /** Illuminated fraction of the Moon's disc, 0 (new) … 1 (full). */
  illuminatedFraction: number;
  /** True while the Moon's elongation is below 180° (first half of the lunation). */
  waxing: boolean;
}

/** Geocentric equatorial position of the Sun at `tMs`. */
export function sunEquatorial(tMs: number): Equatorial {
  return eclipticToEquatorial(sunEcliptic(tMs), obliquityDeg(tMs));
}

/** Geocentric equatorial position of the Moon at `tMs`. */
export function moonEquatorial(tMs: number): Equatorial {
  return eclipticToEquatorial(moonEcliptic(tMs), obliquityDeg(tMs));
}

/**
 * Moon's elongation in ecliptic longitude, λ☾ − λ☉, degrees [0, 360):
 * 0 new moon, 90 first quarter, 180 full moon, 270 last quarter.
 */
export function moonElongationDeg(tMs: number): number {
  return normDeg(moonEcliptic(tMs).lonDeg - sunEcliptic(tMs).lonDeg);
}

/**
 * Sun and Moon in the sky of an observer at (`latDeg`, `lonDeg` east positive)
 * at Unix time `tMs`, plus the Moon's phase.
 */
export function sunMoonPosition(tMs: number, latDeg: number, lonDeg: number): SunMoonPosition {
  const sunEcl = sunEcliptic(tMs);
  const moonEcl = moonEcliptic(tMs);
  const eps = obliquityDeg(tMs);
  const lstDeg = localSiderealTimeDeg(tMs, lonDeg);
  const s = eclipticToEquatorial(sunEcl, eps);
  const m = eclipticToEquatorial(moonEcl, eps);
  const sun = equatorialToHorizontal(s, latDeg, lstDeg);
  const moon = equatorialToHorizontal(m, latDeg, lstDeg);
  // Parallax in altitude: asin(1/r)·cos(alt), r in Earth radii.
  moon.altDeg -= (Math.asin(1 / moonEcl.distEarthRadii) / R) * Math.cos(moon.altDeg * R);
  const elongationDeg = normDeg(moonEcl.lonDeg - sunEcl.lonDeg);
  return {
    sun: { ...sun, decDeg: s.decDeg },
    moon: { ...moon, decDeg: m.decDeg },
    // Phase angle ≈ 180° − elongation (Sun distance ≫ Moon distance).
    illuminatedFraction: (1 - Math.cos(moonEcl.latDeg * R) * Math.cos(elongationDeg * R)) / 2,
    waxing: elongationDeg < 180,
  };
}

/** A planet in the sky of an observer, with its brightness. */
export interface PlanetPosition extends BodyPosition {
  /** Visual magnitude (smaller = brighter). */
  mag: number;
}

/**
 * `planet` in the sky of an observer at (`latDeg`, `lonDeg` east positive)
 * at Unix time `tMs`: geocentric direction (the parallax is below 0.01°),
 * no refraction, like the Sun.
 */
export function planetPosition(
  planet: PlanetKey,
  tMs: number,
  latDeg: number,
  lonDeg: number,
): PlanetPosition {
  const { au, mag } = planetGeocentric(planet, tMs);
  const eq = eclipticToEquatorial(cartesianToEcliptic(au), obliquityDeg(tMs));
  const hor = equatorialToHorizontal(eq, latDeg, localSiderealTimeDeg(tMs, lonDeg));
  return { ...hor, decDeg: eq.decDeg, mag };
}
