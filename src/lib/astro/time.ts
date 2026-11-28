/** Time helpers and unit constants. Pure functions; local time = the runtime's timezone. */

export const MS_PER_MINUTE = 60_000;
export const MS_PER_HOUR = 3_600_000;
export const MS_PER_DAY = 86_400_000;

/** Julian date of the Unix epoch 1970-01-01T00:00Z. */
const JD_UNIX_EPOCH = 2440587.5;

/** Julian date of Schlyter's day 0, 1999-12-31T00:00 (see `schlyterDay`). */
const JD_SCHLYTER_EPOCH = 2451543.5;

/** Julian date of a Unix time in ms (JD 2440587.5 = 1970-01-01T00:00Z). */
export function julianDate(tMs: number): number {
  return tMs / MS_PER_DAY + JD_UNIX_EPOCH;
}

/**
 * Day number `d` of Paul Schlyter's orbital elements: days since
 * 1999-12-31T00:00 (JD 2451543.5). UT is used for TT; the ~70 s difference is
 * far below the model accuracy.
 */
export function schlyterDay(tMs: number): number {
  return julianDate(tMs) - JD_SCHLYTER_EPOCH;
}

/** Start (00:00 local time) of the local calendar day containing `tMs`. */
export function localDayStartMs(tMs: number): number {
  const d = new Date(tMs);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}
