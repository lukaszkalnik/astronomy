/**
 * URL parameters of the moon path page (task 0010):
 * `?d=2026-12-15T20:00Z&place=cologne` or `?d=…&lat=50.94&lon=6.96`.
 * Parsing gives only the fields that are present and valid; the caller fills
 * the rest from `localStorage` and the defaults.
 */

import { buildSearch, formatDateTimeParam, parseDateTimeParam } from "../../lib/urlState";
import { locationParams, parseLocationParams } from "../shared/location";

export interface MoonPathUrlState {
  tMs?: number;
  latDeg?: number;
  lonDeg?: number;
}

/**
 * `d` (see `parseDateTimeParam`), `place` (a preset slug) and `lat` (−90…90) /
 * `lon` (−180…180). `lat` / `lon` win over `place`; each is taken on its own.
 */
export function parseMoonPathUrl(search: string): MoonPathUrlState {
  const q = new URLSearchParams(search);
  const out: MoonPathUrlState = {};
  const tMs = parseDateTimeParam(q.get("d"));
  if (tMs !== null) out.tMs = tMs;
  return { ...out, ...parseLocationParams(q) };
}

/**
 * The query string for a state: `d` only when `tMs` is given (a page opened
 * without `d` shows "now"), `place` for a preset location, else `lat` / `lon`.
 */
export function moonPathSearch(s: { tMs: number | null; latDeg: number; lonDeg: number }): string {
  const params: [string, string][] = [];
  if (s.tMs !== null) params.push(["d", formatDateTimeParam(s.tMs)]);
  params.push(...locationParams(s));
  return buildSearch(params);
}
