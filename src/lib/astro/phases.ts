/** Moon phases: search for phase times and classify the current phase. Pure functions. */

import { wrapDeg180 } from "./angles";
import { moonEcliptic } from "./moon";
import { sunEcliptic } from "./sun";
import { MS_PER_HOUR as H } from "./time";

/** Elongation (Moon − Sun ecliptic longitude) of the four principal phases, degrees. */
export const LUNAR_PHASE_DEG = {
  new: 0,
  firstQuarter: 90,
  full: 180,
  lastQuarter: 270,
} as const;

/** Phase keys returned by `moonPhaseName`; display texts live in the i18n catalogs. */
export type MoonPhaseKey =
  | "new"
  | "waxingCrescent"
  | "firstQuarter"
  | "waxingGibbous"
  | "full"
  | "waningGibbous"
  | "lastQuarter"
  | "waningCrescent";

/** Elongation − target, wrapped to [−180, 180): crosses 0 upwards at the phase. */
function elongationOffsetDeg(tMs: number, targetDeg: number): number {
  return wrapDeg180(moonEcliptic(tMs).lonDeg - sunEcliptic(tMs).lonDeg - targetDeg);
}

/**
 * Unix time (ms) at which the Moon's elongation next reaches
 * `targetElongationDeg` (see `LUNAR_PHASE_DEG`), searching from `t0Ms`
 * forwards (`direction` 1) or backwards (−1), starting 1 h away from `t0Ms`.
 * Steps 6 h until the offset changes sign, then bisects 30 times
 * (≈ 0.02 ms). Returns `t0Ms` if nothing is found within 50 days.
 */
export function findLunarPhase(
  t0Ms: number,
  targetElongationDeg: number,
  direction: 1 | -1,
): number {
  const f = (tMs: number): number => elongationOffsetDeg(tMs, targetElongationDeg);
  let a = t0Ms + direction * H;
  let fa = f(a);
  for (let i = 0; i < 200; i++) {
    const b = a + direction * 6 * H;
    const fb = f(b);
    const lo = direction > 0 ? fa : fb;
    const hi = direction > 0 ? fb : fa;
    // A real crossing, not the jump from +180 to −180 half a lunation away.
    if (lo < 0 && hi >= 0 && hi - lo < 90) {
      let x = Math.min(a, b);
      let y = Math.max(a, b);
      for (let j = 0; j < 30; j++) {
        const m = (x + y) / 2;
        if (f(m) < 0) x = m;
        else y = m;
      }
      return (x + y) / 2;
    }
    a = b;
    fa = fb;
  }
  return t0Ms;
}

/**
 * Phase key for the illuminated fraction `illum` (0…1) and the waxing flag:
 * new / full below 3 % / above 97 %, quarters between 45 % and 55 %.
 */
export function moonPhaseName(illum: number, waxing: boolean): MoonPhaseKey {
  if (illum < 0.03) return "new";
  if (illum > 0.97) return "full";
  if (illum > 0.45 && illum < 0.55) return waxing ? "firstQuarter" : "lastQuarter";
  if (illum < 0.5) return waxing ? "waxingCrescent" : "waningCrescent";
  return waxing ? "waxingGibbous" : "waningGibbous";
}
