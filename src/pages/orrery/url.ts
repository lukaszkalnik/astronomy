/**
 * URL parameters of the 3D model page (tasks 0010, 0027): `?d=2026-12-15T20:00Z`,
 * the shown moment. A page opened without `d` shows "now".
 */
import { buildSearch, formatDateTimeParam, parseDateTimeParam } from "../../lib/urlState";

export interface OrreryUrlState {
  tMs?: number;
}

/** `d` (see `parseDateTimeParam`); anything malformed is left out. */
export function parseOrreryUrl(search: string): OrreryUrlState {
  const tMs = parseDateTimeParam(new URLSearchParams(search).get("d"));
  return tMs === null ? {} : { tMs };
}

/** The query string for the moment `tMs` (to the minute, UTC), or "" for none. */
export function orrerySearch(tMs: number | null): string {
  return buildSearch(tMs === null ? [] : [["d", formatDateTimeParam(tMs)]]);
}
