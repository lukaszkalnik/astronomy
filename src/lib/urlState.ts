/**
 * Parsing and writing of URL query parameters for shareable page state
 * (task 0010). Pure functions: every value from the URL arrives as
 * `string | null` and is validated strictly (format, finiteness, range,
 * allow-list); anything else gives `null`, so the caller falls back to
 * `localStorage` or its default. Unknown parameters are simply not read.
 */

/**
 * Plain decimal numbers only: optional minus, up to 3 integer digits, up to 6
 * decimals. Rejects exponents ("1e999"), "NaN", "Infinity", hex, whitespace.
 */
const DECIMAL_RE = /^-?\d{1,3}(?:\.\d{1,6})?$/;

/** A decimal number within [minIncl, maxIncl], or null. */
export function parseDecimalParam(
  raw: string | null,
  minIncl: number,
  maxIncl: number,
): number | null {
  if (raw === null || !DECIMAL_RE.test(raw)) return null;
  const x = Number(raw);
  return Number.isFinite(x) && x >= minIncl && x <= maxIncl ? x : null;
}

/** A whole number (digits only) within [minIncl, maxIncl], or null. */
export function parseIntegerParam(
  raw: string | null,
  minIncl: number,
  maxIncl: number,
): number | null {
  if (raw === null || !/^\d{1,4}$/.test(raw)) return null;
  const n = Number(raw);
  return n >= minIncl && n <= maxIncl ? n : null;
}

/** `raw` if it is one of `allowed`, else null (no case folding, no trimming). */
export function parseSlugParam<T extends string>(
  raw: string | null,
  allowed: readonly T[],
): T | null {
  return allowed.find((a) => a === raw) ?? null;
}

/** Years accepted in a date parameter (the simplified models are meant for "now ± a century"). */
export const URL_MIN_YEAR = 1900;
export const URL_MAX_YEAR = 2100;

/** `YYYY-MM-DD`, optional `THH:MM`, optional `Z` or `±HH:MM` offset. */
const DATE_TIME_RE = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?(Z|[+-]\d{2}:\d{2})?$/;

/**
 * A moment in Unix ms from `2026-12-15T20:00Z`, `2026-12-15T21:00+01:00`,
 * `2026-12-15T21:00` or `2026-12-15` (the last two in the device timezone,
 * the date alone at 00:00). Null for anything malformed, impossible dates
 * (31 April), an offset without a time, or a year outside 1900…2100.
 */
export function parseDateTimeParam(raw: string | null): number | null {
  const m = raw === null ? null : DATE_TIME_RE.exec(raw);
  if (!m) return null;
  const [, ys = "", mos = "", ds = "", hs, mis, zone] = m;
  const [y, mo, d] = [Number(ys), Number(mos), Number(ds)];
  const [h, mi] = [Number(hs ?? "0"), Number(mis ?? "0")];
  if (zone !== undefined && hs === undefined) return null;
  if (y < URL_MIN_YEAR || y > URL_MAX_YEAR || h > 23 || mi > 59) return null;
  // Day exists in that month (Date.UTC would roll 31 April over to 1 May).
  const check = new Date(Date.UTC(y, mo - 1, d));
  if (check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) return null;
  if (zone === undefined) return new Date(y, mo - 1, d, h, mi).getTime();
  const offsetMin =
    zone === "Z"
      ? 0
      : (zone.startsWith("-") ? -1 : 1) * (Number(zone.slice(1, 3)) * 60 + Number(zone.slice(4)));
  if (Math.abs(offsetMin) > 14 * 60) return null;
  return Date.UTC(y, mo - 1, d, h, mi) - offsetMin * 60_000;
}

const pad2 = (n: number): string => String(n).padStart(2, "0");

/**
 * The moment as UTC to the minute: `2026-12-15T20:00Z`. UTC rather than the
 * device's local time, so a shared link shows the same moment everywhere.
 */
export function formatDateTimeParam(tMs: number): string {
  const d = new Date(tMs);
  return (
    `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}` +
    `T${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}Z`
  );
}

/** A number for the URL with at most `maxDecimals` decimals and no trailing zeros: 50.94, 51, -0.18. */
export function formatDecimalParam(x: number, maxDecimals: number): string {
  const f = 10 ** maxDecimals;
  const rounded = Math.round(x * f) / f;
  // Avoid "-0".
  return String(rounded === 0 ? 0 : rounded);
}

/** The query string (with "?", or "" when empty) of the given parameters, in order. */
export function buildSearch(params: readonly (readonly [string, string])[]): string {
  const s = new URLSearchParams(params.map(([k, v]) => [k, v])).toString();
  return s === "" ? "" : `?${s}`;
}
