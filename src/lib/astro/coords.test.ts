import { describe, expect, it } from "vitest";
import { eclipticToEquatorial, equatorialToHorizontal, localSiderealTimeDeg } from "./coords";
import { obliquityDeg, OBLIQUITY_J2000_DEG } from "./obliquity";

describe("localSiderealTimeDeg", () => {
  it("matches Meeus example 12.a (GMST 1987-04-10 0h UT = 13h10m46.3668s)", () => {
    const gmstDeg = (13 + 10 / 60 + 46.3668 / 3600) * 15;
    expect(localSiderealTimeDeg(Date.UTC(1987, 3, 10), 0)).toBeCloseTo(gmstDeg, 3);
  });

  it("adds the east longitude and wraps to [0, 360)", () => {
    const t = Date.UTC(2026, 0, 1);
    const g = localSiderealTimeDeg(t, 0);
    expect(localSiderealTimeDeg(t, 90)).toBeCloseTo((g + 90) % 360, 9);
    expect(localSiderealTimeDeg(t, -g - 1)).toBeCloseTo(359, 9);
  });
});

describe("eclipticToEquatorial", () => {
  it("leaves the equinox points in place and lifts λ = 90° by ε", () => {
    const eps = OBLIQUITY_J2000_DEG;
    expect(eclipticToEquatorial({ lonDeg: 0, latDeg: 0 }, eps)).toEqual({ raDeg: 0, decDeg: 0 });
    const s = eclipticToEquatorial({ lonDeg: 90, latDeg: 0 }, eps);
    expect(s.raDeg).toBeCloseTo(90, 12);
    expect(s.decDeg).toBeCloseTo(eps, 12);
    // The ecliptic pole sits at RA 270°, δ = 90° − ε.
    const pole = eclipticToEquatorial({ lonDeg: 0, latDeg: 90 }, eps);
    expect(pole.raDeg).toBeCloseTo(270, 9);
    expect(pole.decDeg).toBeCloseTo(90 - eps, 9);
  });
});

describe("equatorialToHorizontal", () => {
  it("puts a star on the meridian due South at altitude 90° − φ + δ", () => {
    const h = equatorialToHorizontal({ raDeg: 100, decDeg: 10 }, 50, 100);
    expect(h.azDeg).toBeCloseTo(180, 9);
    expect(h.altDeg).toBeCloseTo(50, 9);
  });

  it("at the North pole (φ = 90°) the altitude equals the declination", () => {
    for (const lst of [0, 77, 200]) {
      expect(equatorialToHorizontal({ raDeg: 30, decDeg: 12 }, 90, lst).altDeg).toBeCloseTo(12, 9);
    }
  });

  it("at the South pole (φ = −90°) the altitude is minus the declination", () => {
    expect(equatorialToHorizontal({ raDeg: 30, decDeg: -40 }, -90, 0).altDeg).toBeCloseTo(40, 9);
  });

  it("rises in the East and sets in the West for δ = 0", () => {
    expect(equatorialToHorizontal({ raDeg: 0, decDeg: 0 }, 50, -90).azDeg).toBeCloseTo(90, 9);
    expect(equatorialToHorizontal({ raDeg: 0, decDeg: 0 }, 50, 90).azDeg).toBeCloseTo(270, 9);
  });

  it("returns azimuths in [0, 360) also just west of North", () => {
    // Circumpolar star below the pole, slightly west of the lower meridian.
    const h = equatorialToHorizontal({ raDeg: 0, decDeg: 80 }, 50, 179);
    expect(h.azDeg).toBeGreaterThanOrEqual(0);
    expect(h.azDeg).toBeLessThan(360);
    expect(Math.min(h.azDeg, 360 - h.azDeg)).toBeLessThan(1);
  });
});

describe("obliquityDeg", () => {
  it("agrees with the J2000 constant in 2000 and decreases slowly", () => {
    expect(obliquityDeg(Date.UTC(2000, 0, 1, 12))).toBeCloseTo(OBLIQUITY_J2000_DEG, 4);
    const perCentury = obliquityDeg(Date.UTC(2100, 0, 1)) - obliquityDeg(Date.UTC(2000, 0, 1));
    expect(perCentury).toBeCloseTo(-0.013, 3);
  });
});
