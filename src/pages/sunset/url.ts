/**
 * URL parameters of the sunset page (task 0010): `?lat=51&day=172` – the
 * latitude φ (0…72°, the slider's range) and the day of the year (1…366)
 * standing for the Earth's orbital position λ. Parsing gives only the
 * fields that are present and valid; the rest keep their defaults.
 */

import {
  buildSearch,
  formatDecimalParam,
  parseDecimalParam,
  parseIntegerParam,
} from "../../lib/urlState";
import { dayOfYearForEclLon, eclLonForDayOfYear } from "./orbitGeometry";

/** Latitude range of the page (slider `#lat`), degrees. */
export const SUNSET_LAT_MIN_DEG = 0;
export const SUNSET_LAT_MAX_DEG = 72;

export interface SunsetUrlState {
  latDeg?: number;
  eclLonDeg?: number;
}

export function parseSunsetUrl(search: string): SunsetUrlState {
  const q = new URLSearchParams(search);
  const out: SunsetUrlState = {};
  const latDeg = parseDecimalParam(q.get("lat"), SUNSET_LAT_MIN_DEG, SUNSET_LAT_MAX_DEG);
  if (latDeg !== null) out.latDeg = latDeg;
  const day = parseIntegerParam(q.get("day"), 1, 366);
  if (day !== null) out.eclLonDeg = eclLonForDayOfYear(day);
  return out;
}

/** The query string for a state; λ is rounded to its day (as on the orbit's date label). */
export function sunsetSearch(s: { latDeg: number; eclLonDeg: number }): string {
  return buildSearch([
    ["lat", formatDecimalParam(s.latDeg, 2)],
    ["day", String(dayOfYearForEclLon(s.eclLonDeg))],
  ]);
}
