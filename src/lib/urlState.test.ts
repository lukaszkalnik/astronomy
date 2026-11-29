import { describe, expect, it } from "vitest";
import {
  buildSearch,
  formatDateTimeParam,
  formatDecimalParam,
  parseDateTimeParam,
  parseDecimalParam,
  parseIntegerParam,
  parseSlugParam,
} from "./urlState";

describe("parseDecimalParam", () => {
  it("reads plain decimals within the range", () => {
    expect(parseDecimalParam("50.94", -90, 90)).toBe(50.94);
    expect(parseDecimalParam("-0.18", -90, 90)).toBe(-0.18);
    expect(parseDecimalParam("90", -90, 90)).toBe(90);
    expect(parseDecimalParam("-180", -180, 180)).toBe(-180);
  });

  it("rejects missing, out-of-range and non-plain numbers", () => {
    for (const raw of [
      null,
      "",
      " 50",
      "50 ",
      "1e999",
      "1e1",
      "NaN",
      "Infinity",
      "-Infinity",
      "0x10",
      "+5",
      "5.",
      ".5",
      "1,5",
      "90.0000001",
      "1234",
      "<img src=x onerror=alert(1)>",
    ]) {
      expect(parseDecimalParam(raw, -90, 90), String(raw)).toBeNull();
    }
    expect(parseDecimalParam("90.5", -90, 90)).toBeNull();
    expect(parseDecimalParam("-91", -90, 90)).toBeNull();
  });
});

describe("parseIntegerParam", () => {
  it("reads whole numbers within the range", () => {
    expect(parseIntegerParam("172", 1, 366)).toBe(172);
    expect(parseIntegerParam("1", 1, 366)).toBe(1);
    expect(parseIntegerParam("366", 1, 366)).toBe(366);
  });

  it("rejects everything else", () => {
    for (const raw of [null, "", "0", "367", "-1", "1.5", "17e1", "NaN", " 172", "99999"]) {
      expect(parseIntegerParam(raw, 1, 366), String(raw)).toBeNull();
    }
  });
});

describe("parseSlugParam", () => {
  const allowed = ["cologne", "rome"] as const;
  it("accepts only listed slugs, exactly", () => {
    expect(parseSlugParam("rome", allowed)).toBe("rome");
    expect(parseSlugParam("Rome", allowed)).toBeNull();
    expect(parseSlugParam(" rome", allowed)).toBeNull();
    expect(parseSlugParam("<img src=x onerror=alert(1)>", allowed)).toBeNull();
    expect(parseSlugParam(null, allowed)).toBeNull();
  });
});

describe("parseDateTimeParam (TZ=Europe/Berlin)", () => {
  it("reads UTC and offset times as absolute moments", () => {
    expect(parseDateTimeParam("2026-12-15T20:00Z")).toBe(Date.UTC(2026, 11, 15, 20, 0));
    expect(parseDateTimeParam("2026-12-15T21:00+01:00")).toBe(Date.UTC(2026, 11, 15, 20, 0));
    expect(parseDateTimeParam("2026-12-15T15:30-04:30")).toBe(Date.UTC(2026, 11, 15, 20, 0));
  });

  it("reads times without a zone in the device timezone", () => {
    expect(parseDateTimeParam("2026-12-15T21:00")).toBe(Date.UTC(2026, 11, 15, 20, 0));
    expect(parseDateTimeParam("2026-07-01T12:00")).toBe(Date.UTC(2026, 6, 1, 10, 0));
    expect(parseDateTimeParam("2026-12-15")).toBe(Date.UTC(2026, 11, 14, 23, 0));
  });

  it("accepts the year window 1900…2100 and leap days", () => {
    expect(parseDateTimeParam("1900-01-01T00:00Z")).toBe(Date.UTC(1900, 0, 1));
    expect(parseDateTimeParam("2100-12-31T23:59Z")).toBe(Date.UTC(2100, 11, 31, 23, 59));
    expect(parseDateTimeParam("2028-02-29T12:00Z")).toBe(Date.UTC(2028, 1, 29, 12));
  });

  it("rejects malformed and impossible values", () => {
    for (const raw of [
      null,
      "",
      "now",
      "1899-12-31T23:59Z",
      "2101-01-01T00:00Z",
      "2026-02-29T12:00Z",
      "2026-04-31",
      "2026-13-01",
      "2026-00-10",
      "2026-12-00",
      "2026-12-15T24:00",
      "2026-12-15T12:60",
      "2026-12-15T12:00:00Z",
      "2026-12-15T12:00+15:00",
      "2026-12-15Z",
      "2026-12-15T12",
      "26-12-15",
      "2026-12-15T12:00z",
      "1e999",
      "<img src=x onerror=alert(1)>",
    ]) {
      expect(parseDateTimeParam(raw), String(raw)).toBeNull();
    }
  });
});

describe("formatDateTimeParam", () => {
  it("writes UTC to the minute and round-trips", () => {
    const tMs = Date.UTC(2026, 11, 15, 20, 5);
    expect(formatDateTimeParam(tMs)).toBe("2026-12-15T20:05Z");
    expect(parseDateTimeParam(formatDateTimeParam(tMs))).toBe(tMs);
    expect(formatDateTimeParam(Date.UTC(1999, 0, 2, 3, 4, 59))).toBe("1999-01-02T03:04Z");
  });
});

describe("formatDecimalParam", () => {
  it("rounds and drops trailing zeros", () => {
    expect(formatDecimalParam(50.94, 2)).toBe("50.94");
    expect(formatDecimalParam(51, 2)).toBe("51");
    expect(formatDecimalParam(40.70000001, 2)).toBe("40.7");
    expect(formatDecimalParam(-0.001, 2)).toBe("0");
    expect(formatDecimalParam(-33.875, 2)).toBe("-33.87");
  });
});

describe("buildSearch", () => {
  it("encodes in order, empty gives no question mark", () => {
    expect(buildSearch([])).toBe("");
    expect(
      buildSearch([
        ["d", "2026-12-15T20:00Z"],
        ["place", "cologne"],
      ]),
    ).toBe("?d=2026-12-15T20%3A00Z&place=cologne");
  });
});
