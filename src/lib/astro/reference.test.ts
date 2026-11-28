/**
 * Reference checks against JPL Horizons (https://ssd.jpl.nasa.gov/horizons/),
 * retrieved 2026-11-28 via the Horizons API: observer tables, time scale UT,
 * APPARENT=AIRLESS (no refraction, like our model). Topocentric sites
 * (geodetic, height 0): Köln 50.94° N 6.96° E, Sydney 33.87° S 151.21° E.
 * Phase times and solstice/equinox instants were interpolated from hourly
 * geocentric ecliptic longitudes (quantity 31) of the Sun (10) and Moon (301);
 * they agree with the published USNO / timeanddate.com times to the minute
 * (e.g. full moon 2026-12-24 01:28 UTC, total solar eclipse 2026-08-12).
 *
 * Tolerances (task 0004): Sun ±0.1°, Moon ±0.5°, phase times ±30 min.
 */

import { describe, expect, it } from "vitest";
import { wrapDeg180 } from "./angles";
import { findLunarPhase } from "./phases";
import { sunEquatorial, sunMoonPosition } from "./position";
import { solarDeclinationDeg } from "./sun";
import { SUN_DIAMETER_DEG, sunsetGeometry } from "./sunsetGeometry";

const KOELN = { latDeg: 50.94, lonDeg: 6.96 };
const SYDNEY = { latDeg: -33.87, lonDeg: 151.21 };

/** Angular distance in degrees, short way round (for azimuths near 0/360°). */
const angleErr = (a: number, b: number): number => Math.abs(wrapDeg180(a - b));

type Site = typeof KOELN;
/** [UTC time, site, Horizons azimuth °, Horizons elevation °] */
type AltAzRef = readonly [string, Site, number, number];

const SUN: AltAzRef[] = [
  ["2026-03-20T06:00Z", KOELN, 94.041771, 3.085651],
  ["2026-06-21T12:00Z", KOELN, 192.809959, 62.038317],
  ["2026-09-23T02:00Z", KOELN, 46.045278, -29.428047],
  ["2026-12-21T11:00Z", KOELN, 172.818133, 15.322763],
  ["2026-11-28T18:00Z", KOELN, 263.475007, -22.626327],
  ["2026-03-20T06:00Z", SYDNEY, 288.161746, 25.142135],
  // Azimuth just west of North: wrap-around at 360°.
  ["2026-06-21T02:00Z", SYDNEY, 359.151366, 32.6855],
  ["2026-12-21T02:00Z", SYDNEY, 351.219745, 79.453401],
];

const MOON: AltAzRef[] = [
  ["2026-03-20T06:00Z", KOELN, 78.120051, 0.853481],
  ["2026-06-21T12:00Z", KOELN, 99.220562, 6.53549],
  ["2026-12-21T02:00Z", KOELN, 279.221387, 20.142166],
  ["2026-11-28T18:00Z", KOELN, 35.68334, -11.792807],
  ["2026-03-20T06:00Z", SYDNEY, 305.594039, 27.966567],
  ["2026-06-21T12:00Z", SYDNEY, 283.910866, 18.731893],
  // Azimuth just east of North: wrap-around at 0°.
  ["2026-12-21T11:00Z", SYDNEY, 3.160016, 31.768876],
  ["2026-11-28T18:00Z", SYDNEY, 357.617596, 34.356556],
];

const name = (body: string, [iso, site]: AltAzRef): string =>
  `${body} ${site === KOELN ? "Köln" : "Sydney"} ${iso}`;

describe("Sun altitude/azimuth vs. JPL Horizons (±0.1°)", () => {
  it.each(SUN.map((r) => [name("Sun", r), r] as const))("%s", (_, [iso, site, azDeg, altDeg]) => {
    const p = sunMoonPosition(Date.parse(iso), site.latDeg, site.lonDeg).sun;
    expect(Math.abs(p.altDeg - altDeg)).toBeLessThan(0.1);
    expect(angleErr(p.azDeg, azDeg)).toBeLessThan(0.1);
  });
});

describe("Moon altitude/azimuth vs. JPL Horizons, topocentric (±0.5°)", () => {
  it.each(MOON.map((r) => [name("Moon", r), r] as const))("%s", (_, [iso, site, azDeg, altDeg]) => {
    const p = sunMoonPosition(Date.parse(iso), site.latDeg, site.lonDeg).moon;
    expect(Math.abs(p.altDeg - altDeg)).toBeLessThan(0.5);
    expect(angleErr(p.azDeg, azDeg)).toBeLessThan(0.5);
  });
});

describe("Moon phase times 2026 vs. JPL Horizons (±30 min)", () => {
  it.each([
    [0, "2026-01-18T19:52Z"],
    [180, "2026-03-03T11:38Z"],
    [90, "2026-06-21T21:55Z"],
    [0, "2026-08-12T17:37Z"],
    [270, "2026-10-03T13:25Z"],
    [180, "2026-12-24T01:28Z"],
    // Year boundary: searched backwards from 2027.
    [270, "2026-12-30T18:59Z"],
  ] as const)("elongation %s° at %s", (target, iso) => {
    const refMs = Date.parse(iso);
    const fwd = findLunarPhase(refMs - 5 * 86_400_000, target, 1);
    const back = findLunarPhase(refMs + 5 * 86_400_000, target, -1);
    expect(Math.abs(fwd - refMs)).toBeLessThan(30 * 60_000);
    // Bisection resolves ≈ 0.02 ms in either direction.
    expect(Math.abs(back - fwd)).toBeLessThan(1);
  });
});

describe("solar declination at the 2026 equinoxes and solstices vs. JPL Horizons", () => {
  // Instants where the Sun's apparent ecliptic longitude is 0/90/180/270°,
  // with Horizons' geocentric apparent declination at that minute.
  it.each([
    ["March equinox", "2026-03-20T14:46Z", 0, 0.00009],
    ["June solstice", "2026-06-21T08:25Z", 90, 23.43793],
    ["September equinox", "2026-09-23T00:05Z", 180, 0.00006],
    ["December solstice", "2026-12-21T20:50Z", 270, -23.43742],
  ] as const)("%s %s", (_, iso, eclLonDeg, decDeg) => {
    expect(Math.abs(sunEquatorial(Date.parse(iso)).decDeg - decDeg)).toBeLessThan(0.1);
    // Timeless circular model of the sunset page (J2000 obliquity).
    expect(Math.abs(solarDeclinationDeg(eclLonDeg) - decDeg)).toBeLessThan(0.01);
  });
});

describe("sunset duration and azimuth vs. JPL Horizons", () => {
  // Rate of descent from Horizons' 1-minute airless elevations around 0°:
  // equator (0°, 0°) 2026-03-20 18:07→18:08 UTC: 0.087647° → −0.162404°;
  // Köln 2026-03-20 17:40→17:41: −0.040046° → −0.197398°;
  // Köln 2026-06-21 19:43→19:44: 0.022498° → −0.099572° (azimuth 309.0995° → 309.2937°).
  const durationMin = (dropDegPerMin: number): number => SUN_DIAMETER_DEG / dropDegPerMin;
  const cases = [
    ["equator, March equinox", 0, "2026-03-20T18:07:30Z", durationMin(0.250051)],
    ["Köln, March equinox", KOELN.latDeg, "2026-03-20T17:40:30Z", durationMin(0.157352)],
    ["Köln, June solstice", KOELN.latDeg, "2026-06-21T19:43:30Z", durationMin(0.12207)],
  ] as const;

  it.each(cases)("%s (±1 %)", (_, latDeg, iso, refMin) => {
    const g = sunsetGeometry(latDeg, sunEquatorial(Date.parse(iso)).decDeg);
    if (g.state !== "ok") throw new Error(g.state);
    expect(Math.abs(g.durationMin / refMin - 1)).toBeLessThan(0.01);
  });

  it("sunset at 51° N lasts ≈ 1.6× (March) and ≈ 2× (June) as long as at the equator", () => {
    // 2.13 min, 3.39 min, 4.37 min
    const [[, , , eq], [, , , mar], [, , , jun]] = cases;
    expect(mar / eq).toBeCloseTo(1.59, 2);
    expect(jun / eq).toBeCloseTo(2.05, 2);
  });

  it("Köln June solstice sunset azimuth (±0.2°)", () => {
    // Elevation 0° at 19:43:11 UTC, interpolated azimuth 309.135°.
    const g = sunsetGeometry(KOELN.latDeg, sunEquatorial(Date.parse("2026-06-21T19:43Z")).decDeg);
    if (g.state !== "ok") throw new Error(g.state);
    expect(Math.abs(g.azSetDeg - 309.135)).toBeLessThan(0.2);
  });
});
