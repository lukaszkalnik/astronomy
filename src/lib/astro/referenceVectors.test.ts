/**
 * 3D vectors (task 0026) against JPL Horizons (https://ssd.jpl.nasa.gov/horizons/),
 * retrieved 2026-11-29 via the Horizons API:
 *   EPHEM_TYPE=VECTORS, REF_PLANE=ECLIPTIC, REF_SYSTEM=ICRF (ecliptic and
 *   equinox of J2000.0), VEC_CORR=NONE (geometric), TIME_TYPE=UT, VEC_TABLE=1;
 *   Earth: COMMAND=399 CENTER=@10 (Sun centre), OUT_UNITS=AU-D;
 *   Moon:  COMMAND=301 CENTER=@399 (Earth centre), OUT_UNITS=KM-S.
 *
 * Our vectors are in the ecliptic of date. Conversion J2000 → of date: rotation
 * about the ecliptic pole by the general precession in longitude
 * p = 5029.0966″·T + 1.11113″·T² (T = Julian centuries since J2000; Meeus,
 * *Astronomical Algorithms*, ch. 21 / IAU 1976). The motion of the ecliptic
 * itself (≈ 47″ per century, ≤ 0.004° in latitude here) is neglected.
 *
 * Tolerances (task 0026): Earth direction 0.01°, Earth distance 1e-4 AU;
 * Moon direction 0.5°, Moon distance 1 %.
 */

import { describe, expect, it } from "vitest";
import { RAD_PER_DEG as R } from "./angles";
import { AU_KM } from "./bodies";
import { mulMat3Vec3, rotationZMat3 } from "./mat3";
import { julianDate } from "./time";
import { dot, length, normalize, type Vec3 } from "./vec3";
import { earthHeliocentricAu, moonGeocentricAu } from "./vectors";

/** J2000 ecliptic vector → ecliptic of date (precession in longitude only). */
function precessToDate(v: Vec3, tMs: number): Vec3 {
  const T = (julianDate(tMs) - 2451545) / 36525;
  return mulMat3Vec3(rotationZMat3((5029.0966 * T + 1.11113 * T * T) / 3600), v);
}

const angleDeg = (a: Vec3, b: Vec3): number =>
  Math.acos(Math.min(1, dot(normalize(a), normalize(b)))) / R;

/** [UT, Horizons x, y, z] – Earth in AU (heliocentric), Moon in km (geocentric). */
type VecRef = readonly [string, number, number, number];

const EARTH: VecRef[] = [
  ["2026-01-03T12:00Z", -2.171219687248243e-1, 9.590314377303438e-1, -5.828704966056599e-5],
  ["2026-03-20T06:00Z", -9.957368089970087e-1, 1.260598068092016e-2, 3.144300667318642e-6],
  ["2026-06-21T12:00Z", -3.964228238261491e-3, -1.016195021156986, 6.207853774108812e-5],
  ["2026-09-23T02:00Z", 1.003541211104072, -5.117888470160878e-3, -5.11854790550889e-6],
  ["2026-12-21T11:00Z", 1.35797848915949e-2, 9.836669562545806e-1, -6.427815294605426e-5],
  ["2030-07-01T00:00Z", 1.558173213563836e-1, -1.004674229648443, 7.024943301927274e-5],
];

const MOON: VecRef[] = [
  ["2026-01-03T12:00Z", -8.671450011931339e4, 3.509910963799866e5, 2.668573518329207e4],
  ["2026-03-20T06:00Z", 3.565967290103729e5, 9.503536824189493e4, 2.005895350694154e4],
  ["2026-06-21T12:00Z", -3.842657447235182e5, 3.466401457704087e4, -1.358634141247354e4],
  ["2026-09-23T02:00Z", 2.857812329888032e5, -2.727759452205176e5, -8.034892318580853e3],
  ["2026-12-21T11:00Z", 2.207186528913793e5, 2.88361879919535e5, 3.244219375850783e4],
  ["2030-07-01T00:00Z", -6.922875875215196e4, 3.952410788898312e5, -1.504184958688664e4],
];

describe("Earth heliocentric vector vs. JPL Horizons (0.01°, 1e-4 AU)", () => {
  it.each(EARTH)("%s", (iso, x, y, z) => {
    const tMs = Date.parse(iso);
    const ref = precessToDate([x, y, z], tMs);
    const v = earthHeliocentricAu(tMs);
    expect(angleDeg(v, ref)).toBeLessThan(0.01);
    expect(Math.abs(length(v) - length(ref))).toBeLessThan(1e-4);
  });
});

describe("Moon geocentric vector vs. JPL Horizons (0.5°, 1 %)", () => {
  it.each(MOON)("%s", (iso, x, y, z) => {
    const tMs = Date.parse(iso);
    const ref = precessToDate([x / AU_KM, y / AU_KM, z / AU_KM], tMs);
    const v = moonGeocentricAu(tMs);
    expect(angleDeg(v, ref)).toBeLessThan(0.5);
    expect(Math.abs(length(v) / length(ref) - 1)).toBeLessThan(0.01);
  });
});
