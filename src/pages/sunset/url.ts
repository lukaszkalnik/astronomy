/**
 * URL parameters of the sunset page (task 0010): `?lat=51&day=172&view=0.5` –
 * the latitude φ (0…72°, the slider's range), the day of the year (1…366)
 * standing for the Earth's orbital position λ, and the camera of the
 * "one slope, two paths" figure (0…1, task 0049; written only once the
 * visitor moved it). Parsing gives only the fields that are present and
 * valid; the rest keep their defaults.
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
  view?: number;
}

export function parseSunsetUrl(search: string): SunsetUrlState {
  const q = new URLSearchParams(search);
  const out: SunsetUrlState = {};
  const latDeg = parseDecimalParam(q.get("lat"), SUNSET_LAT_MIN_DEG, SUNSET_LAT_MAX_DEG);
  if (latDeg !== null) out.latDeg = latDeg;
  const day = parseIntegerParam(q.get("day"), 1, 366);
  if (day !== null) out.eclLonDeg = eclLonForDayOfYear(day);
  const view = parseDecimalParam(q.get("view"), 0, 1);
  if (view !== null) out.view = view;
  return out;
}

/** The query string for a state; λ is rounded to its day (as on the orbit's date label). */
export function sunsetSearch(s: {
  latDeg: number;
  eclLonDeg: number;
  view?: number;
  viewSet?: boolean;
}): string {
  return buildSearch([
    ["lat", formatDecimalParam(s.latDeg, 2)],
    ["day", String(dayOfYearForEclLon(s.eclLonDeg))],
    ...(s.viewSet && s.view !== undefined
      ? ([["view", formatDecimalParam(s.view, 2)]] as const)
      : []),
  ]);
}
