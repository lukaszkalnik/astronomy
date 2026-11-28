/**
 * Low-precision Moon position (≈ 0.05° in 2026, cf. `reference.test.ts`).
 *
 * Source: Paul Schlyter, "How to compute planetary positions"
 * (https://stjarnhimlen.se/comp/ppcomp.html): mean orbital elements, Kepler's
 * equation (iterated) and the main perturbation terms in longitude (evection,
 * variation, yearly equation, …), latitude and distance.
 */

import { normDeg, RAD_PER_DEG as R } from "./angles";
import { sunElements, type EclipticPosition } from "./sun";
import { schlyterDay } from "./time";

export interface MoonEcliptic extends EclipticPosition {
  /** Earth–Moon distance (centre to centre) in Earth radii. */
  distEarthRadii: number;
}

/** Geocentric ecliptic position of the Moon at Unix time `tMs`. */
export function moonEcliptic(tMs: number): MoonEcliptic {
  const d = schlyterDay(tMs);
  const s = Math.sin;
  const c = Math.cos;
  const sun = sunElements(d);

  // Ascending node N, inclination, argument of perigee w, semi-major axis a
  // (Earth radii), eccentricity e, mean anomaly Mm – all angles in degrees.
  const N = 125.1228 - 0.0529538083 * d;
  const inc = 5.1454 * R;
  const w = 318.0634 + 0.1643573223 * d;
  const a = 60.2666;
  const e = 0.0549;
  const Mm = normDeg(115.3654 + 13.0649929509 * d);
  // Eccentric anomaly: first-order start, then three Newton steps.
  let E = Mm + (e / R) * s(Mm * R) * (1 + e * c(Mm * R));
  for (let k = 0; k < 3; k++) E = E - (E - (e / R) * s(E * R) - Mm) / (1 - e * c(E * R));
  const xv = a * (c(E * R) - e);
  const yv = a * Math.sqrt(1 - e * e) * s(E * R);
  const v = Math.atan2(yv, xv) / R;
  let r = Math.hypot(xv, yv);
  // Rotate from the orbital plane into ecliptic coordinates.
  const u = (v + w) * R;
  const n = N * R;
  const xh = r * (c(n) * c(u) - s(n) * s(u) * c(inc));
  const yh = r * (s(n) * c(u) + c(n) * s(u) * c(inc));
  const zh = r * s(u) * s(inc);
  let lonDeg = Math.atan2(yh, xh) / R;
  let latDeg = Math.atan2(zh, Math.hypot(xh, yh)) / R;

  // Perturbations: mean longitudes Ls, Lm, elongation D, argument of latitude F.
  const Ls = sun.meanAnomalyDeg + sun.argPerihelionDeg;
  const Lm = Mm + w + N;
  const D = (Lm - Ls) * R;
  const F = (Lm - N) * R;
  const M = Mm * R;
  const S = sun.meanAnomalyDeg * R;
  lonDeg +=
    -1.274 * s(M - 2 * D) +
    0.658 * s(2 * D) -
    0.186 * s(S) -
    0.059 * s(2 * M - 2 * D) -
    0.057 * s(M - 2 * D + S) +
    0.053 * s(M + 2 * D) +
    0.046 * s(2 * D - S) +
    0.041 * s(M - S) -
    0.035 * s(D) -
    0.031 * s(M + S) -
    0.015 * s(2 * F - 2 * D) +
    0.011 * s(M - 4 * D);
  latDeg +=
    -0.173 * s(F - 2 * D) -
    0.055 * s(M - F - 2 * D) -
    0.046 * s(M + F - 2 * D) +
    0.033 * s(F + 2 * D) +
    0.017 * s(2 * M + F);
  r += -0.58 * c(M - 2 * D) - 0.46 * c(2 * D);

  return { lonDeg: normDeg(lonDeg), latDeg, distEarthRadii: r };
}
