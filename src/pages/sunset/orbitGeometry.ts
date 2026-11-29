/** Mapping between the Earth's position λ and the orbit figure. Pure functions. */

import { DEG_PER_RAD, RAD_PER_DEG, normDeg } from "../../lib/astro";

/** The orbit circle is drawn as an ellipse: vertical radius = this × horizontal radius. */
export const ORBIT_FLATTEN = 0.42;

/** Angle on the drawn ellipse (radians, canvas convention, y down) for ecliptic longitude λ. */
export function orbitAngleRad(eclLonDeg: number): number {
  return (eclLonDeg + 90) * RAD_PER_DEG;
}

/** Ecliptic longitude λ (0…360°) for a point relative to the orbit centre, in CSS pixels. */
export function eclLonFromOrbitPoint(dx: number, dy: number): number {
  const psiDeg = Math.atan2(dy / ORBIT_FLATTEN, dx) * DEG_PER_RAD;
  return normDeg(psiDeg - 90);
}

/** Day of the year (0 = 1 January) of the March equinox used for the date label. */
const EQUINOX_DAY_OF_YEAR = 79;

/**
 * Approximate calendar date for λ in a common year (2025, local time): the
 * equinox plus λ/360 of a year. Only day and month are meant to be shown.
 */
export function approxDateForEclLon(eclLonDeg: number): Date {
  const date = new Date(2025, 0, 1);
  date.setDate(date.getDate() + dayOfYearForEclLon(eclLonDeg) - 1);
  return date;
}

/** Days per year of the λ ↔ date approximation. */
const DAYS_PER_YEAR = 365.25;
/** A day this close to an equinox or solstice stands for it. */
const SEASON_SNAP_DAYS = 1.5;

/** Day of the year (1 = 1 January … 365) of λ, as on the orbit's date label (URL `day`, task 0010). */
export function dayOfYearForEclLon(eclLonDeg: number): number {
  return (Math.round(EQUINOX_DAY_OF_YEAR + (normDeg(eclLonDeg) / 360) * DAYS_PER_YEAR) % 365) + 1;
}

/**
 * λ for a day of the year (1…366), the inverse of `dayOfYearForEclLon`.
 * Within 1.5 days of an equinox or solstice it gives exactly 0°, 90°, 180°
 * or 270°, so `?day=172` (21 June) or `?day=355` (21 December) lights up the
 * season chip – the approximation puts the solstices on 20 June / December.
 */
export function eclLonForDayOfYear(day: number): number {
  const eclLonDeg = normDeg(((day - 1 - EQUINOX_DAY_OF_YEAR) * 360) / DAYS_PER_YEAR);
  const season = Math.round(eclLonDeg / 90) * 90;
  const snapDeg = (SEASON_SNAP_DAYS * 360) / DAYS_PER_YEAR;
  return Math.abs(eclLonDeg - season) < snapDeg ? season % 360 : eclLonDeg;
}

const SAME_ECL_LON_TOLERANCE_DEG = 0.6;

/**
 * Whether two ecliptic longitudes are within 0.6° of each other, wrapping at
 * 360° (marks the season chip of the current orbit position).
 * Inverted before (true for opposite points), so June lit up "December" (task 0023).
 */
export function sameEclLon(aDeg: number, bDeg: number): boolean {
  // Difference wrapped into [-180°, 180°).
  const diffDeg = ((((aDeg - bDeg) % 360) + 540) % 360) - 180;
  return Math.abs(diffDeg) < SAME_ECL_LON_TOLERANCE_DEG;
}

/** Keyboard steps of the orbit figure (task 0009): arrow keys ≈ 5 days, Page keys ≈ a month. */
export const ORBIT_KEY_STEP_DEG = 5;
export const ORBIT_PAGE_STEP_DEG = 30;

/**
 * λ after pressing `key` on the focused orbit figure (a slider, task 0009):
 * Right/Up move the Earth on in the year, Left/Down back, PageUp/PageDown
 * by a month, Home to the March equinox. Null for any other key.
 */
export function eclLonAfterKey(key: string, eclLonDeg: number): number | null {
  const step: Record<string, number> = {
    ArrowRight: ORBIT_KEY_STEP_DEG,
    ArrowUp: ORBIT_KEY_STEP_DEG,
    ArrowLeft: -ORBIT_KEY_STEP_DEG,
    ArrowDown: -ORBIT_KEY_STEP_DEG,
    PageUp: ORBIT_PAGE_STEP_DEG,
    PageDown: -ORBIT_PAGE_STEP_DEG,
  };
  if (key === "Home") return 0;
  const d = step[key];
  if (d === undefined) return null;
  // Snap to the step grid so that e.g. 92° → 95° and back lands on 90°.
  const snapped = d > 0 ? Math.floor(eclLonDeg / d) * d : Math.ceil(eclLonDeg / -d) * -d;
  return normDeg(snapped + d);
}
