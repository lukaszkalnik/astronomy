/**
 * Low-precision Sun position (≈ 0.01° in 2026, cf. `reference.test.ts`).
 *
 * Source: Paul Schlyter, "How to compute planetary positions"
 * (https://stjarnhimlen.se/comp/ppcomp.html): mean orbital elements of the
 * Earth–Sun orbit and Kepler's equation (one iteration suffices for e ≈ 0.017).
 */

import { DEG_PER_RAD, normDeg, RAD_PER_DEG as R } from "./angles";
import { OBLIQUITY_J2000_DEG } from "./obliquity";
import { schlyterDay } from "./time";

/** Geocentric ecliptic position (of date) in degrees. */
export interface EclipticPosition {
  /** Ecliptic longitude λ, degrees [0, 360); 0° = March equinox. */
  lonDeg: number;
  /** Ecliptic latitude β, degrees. */
  latDeg: number;
}

export interface SunEcliptic extends EclipticPosition {
  /** Earth–Sun distance in astronomical units. */
  distAu: number;
}

/** Mean elements of the Sun's apparent orbit; shared with the Moon's perturbation terms. */
export interface SunElements {
  /** Argument of perihelion ω, degrees. */
  argPerihelionDeg: number;
  eccentricity: number;
  /** Mean anomaly M, degrees [0, 360). */
  meanAnomalyDeg: number;
}

/** Schlyter's mean elements of the Sun for day number `d` (see `schlyterDay`). */
export function sunElements(d: number): SunElements {
  return {
    argPerihelionDeg: 282.9404 + 4.70935e-5 * d,
    eccentricity: 0.016709 - 1.151e-9 * d,
    meanAnomalyDeg: normDeg(356.047 + 0.9856002585 * d),
  };
}

/** Geocentric ecliptic position of the Sun at Unix time `tMs` (latitude 0 by definition). */
export function sunEcliptic(tMs: number): SunEcliptic {
  const { argPerihelionDeg: w, eccentricity: e, meanAnomalyDeg: M } = sunElements(schlyterDay(tMs));
  // Eccentric anomaly E (degrees), first-order solution of Kepler's equation.
  const E = M + (e / R) * Math.sin(M * R) * (1 + e * Math.cos(M * R));
  const xv = Math.cos(E * R) - e;
  const yv = Math.sqrt(1 - e * e) * Math.sin(E * R);
  return {
    lonDeg: normDeg(Math.atan2(yv, xv) / R + w),
    latDeg: 0,
    distAu: Math.hypot(xv, yv),
  };
}

/**
 * Declination δ of the Sun in degrees for ecliptic longitude λ (0° = March
 * equinox): sin δ = sin ε · sin λ (ecliptic latitude 0). With the J2000
 * obliquity unless `obliquityDeg` is given.
 */
export function solarDeclinationDeg(eclLonDeg: number, obliquityDeg = OBLIQUITY_J2000_DEG): number {
  return Math.asin(Math.sin(obliquityDeg * R) * Math.sin(eclLonDeg * R)) * DEG_PER_RAD;
}
