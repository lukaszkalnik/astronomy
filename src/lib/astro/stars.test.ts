import { describe, expect, it } from "vitest";
import { RAD_PER_DEG as R } from "./angles";
import { BRIGHT_STARS } from "./brightStars";
import { equatorialToHorizontal, localSiderealTimeDeg } from "./coords";
import { horizontalInFrame, observerFrame } from "./earthOrientation";
import { brightStarDirection, starDirection } from "./stars";
import { julianDate } from "./time";
import { length } from "./vec3";

/**
 * Independent check: rigorous precession of the equatorial coordinates
 * (Meeus, *Astronomical Algorithms*, eqs. 21.2–21.4, from J2000), then the
 * usual equatorial → horizontal transform with the local sidereal time.
 */
function precessedHorizontal(raDeg: number, decDeg: number, tMs: number, lat: number, lon: number) {
  const T = (julianDate(tMs) - 2451545) / 36525;
  const arc = (s: number): number => (s / 3600) * R;
  const zeta = arc(2306.2181 * T + 0.30188 * T * T);
  const z = arc(2306.2181 * T + 1.09468 * T * T);
  const theta = arc(2004.3109 * T - 0.42665 * T * T);
  const a0 = raDeg * R;
  const d0 = decDeg * R;
  const A = Math.cos(d0) * Math.sin(a0 + zeta);
  const B = Math.cos(theta) * Math.cos(d0) * Math.cos(a0 + zeta) - Math.sin(theta) * Math.sin(d0);
  const C = Math.sin(theta) * Math.cos(d0) * Math.cos(a0 + zeta) + Math.cos(theta) * Math.sin(d0);
  const ra = (Math.atan2(A, B) + z) / R;
  const dec = Math.asin(C) / R;
  return equatorialToHorizontal({ raDeg: ra, decDeg: dec }, lat, localSiderealTimeDeg(tMs, lon));
}

const angleDiff = (a: number, b: number): number => Math.abs(((a - b + 540) % 360) - 180);

describe("starDirection (task 0036)", () => {
  it("returns unit vectors", () => {
    for (const s of BRIGHT_STARS) expect(length(brightStarDirection(s, 0))).toBeCloseTo(1, 12);
  });

  it("puts the north celestial pole at the observer's latitude", () => {
    const t = Date.UTC(2026, 11, 21, 22);
    const frame = observerFrame(t, 50.94, 6.96);
    const pole = horizontalInFrame(frame, starDirection(0, 90, Date.UTC(2000, 0, 1, 12)));
    expect(pole.altDeg).toBeCloseTo(50.94, 1);
  });

  // Dates 2000 … 2050, places in both hemispheres; tolerance 0.05° (model accuracy ~0.5°).
  const cases = [
    { t: Date.UTC(2026, 11, 21, 22), lat: 50.94, lon: 6.96 },
    { t: Date.UTC(2026, 2, 26, 9), lat: -33.87, lon: 151.21 },
    { t: Date.UTC(2000, 0, 1, 12), lat: 0, lon: 0 },
    { t: Date.UTC(2050, 6, 1, 3), lat: 64.15, lon: -21.94 },
  ];
  for (const { t, lat, lon } of cases) {
    it(`agrees with rigorous precession within 0.05° (${new Date(t).toISOString()}, ${lat}°)`, () => {
      const frame = observerFrame(t, lat, lon);
      for (const s of BRIGHT_STARS) {
        const ref = precessedHorizontal(s[0], s[1], t, lat, lon);
        const got = horizontalInFrame(frame, brightStarDirection(s, t));
        expect(Math.abs(got.altDeg - ref.altDeg)).toBeLessThan(0.05);
        if (Math.abs(ref.altDeg) < 85) {
          expect(angleDiff(got.azDeg, ref.azDeg) * Math.cos(ref.altDeg * R)).toBeLessThan(0.05);
        }
      }
    });
  }

  it("has the expected bright stars: Sirius first, all ≤ 3.4 mag, warm Betelgeuse", () => {
    const [sirius] = BRIGHT_STARS;
    expect(sirius?.[2]).toBe(-1.46);
    expect(BRIGHT_STARS.every((s) => s[2] <= 3.4)).toBe(true);
    expect(BRIGHT_STARS.length).toBeGreaterThan(80);
    const betelgeuse = BRIGHT_STARS.find((s) => Math.abs(s[0] - 88.793) < 0.01);
    expect(betelgeuse?.[3]).toBe(1);
  });
});
