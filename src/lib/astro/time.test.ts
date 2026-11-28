import { describe, expect, it } from "vitest";
import { julianDate, localDayStartMs, MS_PER_DAY, MS_PER_HOUR, schlyterDay } from "./time";

describe("time", () => {
  it("converts Unix ms to Julian date", () => {
    expect(julianDate(0)).toBe(2440587.5);
    // J2000.0 = 2000-01-01T12:00Z = JD 2451545.0
    expect(julianDate(Date.UTC(2000, 0, 1, 12))).toBe(2451545);
    expect(julianDate(MS_PER_DAY)).toBe(2440588.5);
  });

  it("counts Schlyter's day number from 1999-12-31T00:00", () => {
    expect(schlyterDay(Date.UTC(1999, 11, 31))).toBe(0);
    // Schlyter's worked example: 1990-04-19T00:00 UT is d = −3543.
    expect(schlyterDay(Date.UTC(1990, 3, 19))).toBe(-3543);
  });

  it("finds the local day start (Europe/Berlin), also across DST changes", () => {
    expect(localDayStartMs(Date.UTC(2026, 10, 27, 19, 5))).toBe(Date.UTC(2026, 10, 26, 23));
    // 2026-03-29: clocks go forward at 02:00 CET; the day still starts at 00:00 CET.
    expect(localDayStartMs(Date.UTC(2026, 2, 29, 20))).toBe(Date.UTC(2026, 2, 28, 23));
    // Just after local midnight in summer (CEST, UTC+2).
    expect(localDayStartMs(Date.UTC(2026, 5, 20, 22, 30))).toBe(Date.UTC(2026, 5, 20, 22));
  });

  it("gives DST change days their real length (23 h / 25 h)", () => {
    const len = (y: number, m: number, d: number): number =>
      localDayStartMs(Date.UTC(y, m, d + 1, 12)) - localDayStartMs(Date.UTC(y, m, d, 12));
    expect(len(2026, 2, 29)).toBe(23 * MS_PER_HOUR);
    expect(len(2026, 9, 25)).toBe(25 * MS_PER_HOUR);
    expect(len(2026, 9, 26)).toBe(24 * MS_PER_HOUR);
  });

  it("handles the year boundary in local time", () => {
    // 2027-01-01T00:30 CET is still 2026 in UTC.
    expect(localDayStartMs(Date.UTC(2026, 11, 31, 23, 30))).toBe(Date.UTC(2026, 11, 31, 23));
  });
});
