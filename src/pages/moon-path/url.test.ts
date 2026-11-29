import { describe, expect, it } from "vitest";
import { PLACES } from "../shared/location";
import { moonPathSearch, parseMoonPathUrl } from "./url";

describe("parseMoonPathUrl", () => {
  it("reads date, place and coordinates", () => {
    expect(parseMoonPathUrl("?d=2026-12-15T20:00Z&place=north-cape")).toEqual({
      tMs: Date.UTC(2026, 11, 15, 20, 0),
      latDeg: 71.17,
      lonDeg: 25.78,
    });
    expect(parseMoonPathUrl("?lat=-33.5&lon=151.21")).toEqual({ latDeg: -33.5, lonDeg: 151.21 });
    // The task's example: local time of the device (TZ=Europe/Berlin in tests).
    expect(parseMoonPathUrl("?d=2026-12-15T21:00&lat=50.94&lon=6.96")).toEqual({
      tMs: Date.UTC(2026, 11, 15, 20, 0),
      latDeg: 50.94,
      lonDeg: 6.96,
    });
  });

  it("lets lat / lon override the place, each on its own", () => {
    expect(parseMoonPathUrl("?place=rome&lat=45")).toEqual({ latDeg: 45, lonDeg: 12.5 });
    expect(parseMoonPathUrl("?lon=10")).toEqual({ lonDeg: 10 });
  });

  it("ignores malicious, invalid and unknown parameters", () => {
    expect(
      parseMoonPathUrl("?place=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E&lat=1e999&lon=NaN"),
    ).toEqual({});
    expect(parseMoonPathUrl("?place=<img src=x onerror=alert(1)>&lat=1e999&lon=NaN")).toEqual({});
    expect(parseMoonPathUrl("?d=2026-02-30T12:00Z&lat=91&lon=-181&x=1&place=Cologne")).toEqual({});
    expect(parseMoonPathUrl("")).toEqual({});
  });
});

describe("moonPathSearch", () => {
  it("writes a preset as its slug and other places as coordinates", () => {
    expect(moonPathSearch({ tMs: null, latDeg: 50.94, lonDeg: 6.96 })).toBe("?place=cologne");
    expect(moonPathSearch({ tMs: Date.UTC(2026, 11, 15, 20, 0), latDeg: 45.5, lonDeg: 6.96 })).toBe(
      "?d=2026-12-15T20%3A00Z&lat=45.5&lon=6.96",
    );
  });

  it("round-trips state → URL → state", () => {
    const tMs = Date.UTC(2027, 5, 21, 3, 35);
    for (const p of PLACES) {
      const s = { tMs, latDeg: p.latDeg, lonDeg: p.lonDeg };
      expect(parseMoonPathUrl(moonPathSearch(s))).toEqual(s);
    }
    for (const s of [
      { tMs, latDeg: -60, lonDeg: -180 },
      { tMs, latDeg: 72, lonDeg: 180 },
      { tMs, latDeg: 12.5, lonDeg: 25.78 },
    ]) {
      expect(parseMoonPathUrl(moonPathSearch(s))).toEqual(s);
    }
    expect(parseMoonPathUrl(moonPathSearch({ tMs: null, latDeg: 41.9, lonDeg: 12.5 }))).toEqual({
      latDeg: 41.9,
      lonDeg: 12.5,
    });
  });
});
