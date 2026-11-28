/** Obliquity of the ecliptic ε (tilt of Earth's axis against its orbit). */

import { schlyterDay } from "./time";

/**
 * ε at the epoch J2000.0 in degrees (Meeus, *Astronomical Algorithms*, ch. 22).
 * Used where no date is involved, e.g. the timeless sunset explainer.
 */
export const OBLIQUITY_J2000_DEG = 23.4392811;

/**
 * ε of date in degrees, linear model of Schlyter, "How to compute planetary
 * positions": 23.4393° − 3.563e-7° per day since 1999-12-31. Agrees with
 * `OBLIQUITY_J2000_DEG` to 2e-5° in 2000 and drifts −0.013° per century.
 */
export function obliquityDeg(tMs: number): number {
  return 23.4393 - 3.563e-7 * schlyterDay(tMs);
}
