import { describe, expect, it } from "vitest";
import { AU_KM, EARTH_RADIUS_KM } from "./bodies";
import { moonEcliptic } from "./moon";
import { sunEcliptic } from "./sun";
import { length } from "./vec3";
import {
  AU_PER_EARTH_RADIUS,
  cartesianToEcliptic,
  earthHeliocentricAu,
  eclipticToCartesian,
  moonGeocentricAu,
  sunGeocentricAu,
} from "./vectors";

const T = Date.parse("2026-11-29T12:00Z");

describe("eclipticToCartesian / cartesianToEcliptic", () => {
  it("puts λ = 0 on x, λ = 90° on y and β = 90° on z", () => {
    const x = eclipticToCartesian({ lonDeg: 0, latDeg: 0 }, 2);
    expect(x[0]).toBeCloseTo(2, 12);
    const y = eclipticToCartesian({ lonDeg: 90, latDeg: 0 }, 1);
    expect(y[0]).toBeCloseTo(0, 12);
    expect(y[1]).toBeCloseTo(1, 12);
    const z = eclipticToCartesian({ lonDeg: 123, latDeg: 90 }, 1);
    expect(z[2]).toBeCloseTo(1, 12);
  });
  it("round-trips, longitude in [0, 360)", () => {
    const back = cartesianToEcliptic(eclipticToCartesian({ lonDeg: 300.5, latDeg: -4.2 }, 0.0026));
    expect(back.lonDeg).toBeCloseTo(300.5, 10);
    expect(back.latDeg).toBeCloseTo(-4.2, 10);
    expect(back.dist).toBeCloseTo(0.0026, 14);
  });
  it("maps the zero vector to latitude 0", () => {
    expect(cartesianToEcliptic([0, 0, 0])).toEqual({ lonDeg: 0, latDeg: 0, dist: 0 });
  });
});

describe("Earth and Moon vectors", () => {
  it("Earth is opposite the Sun at the Sun's distance", () => {
    const sun = sunEcliptic(T);
    const earth = cartesianToEcliptic(earthHeliocentricAu(T));
    expect(earth.dist).toBeCloseTo(sun.distAu, 12);
    expect(earth.lonDeg).toBeCloseTo((sun.lonDeg + 180) % 360, 9);
    expect(length(sunGeocentricAu(T))).toBeCloseTo(sun.distAu, 12);
  });
  it("Moon vector has the model's direction and distance in AU", () => {
    const m = moonEcliptic(T);
    const v = cartesianToEcliptic(moonGeocentricAu(T));
    expect(v.lonDeg).toBeCloseTo(m.lonDeg, 9);
    expect(v.latDeg).toBeCloseTo(m.latDeg, 9);
    expect(v.dist * AU_KM).toBeCloseTo(m.distEarthRadii * EARTH_RADIUS_KM, 3);
    expect(AU_PER_EARTH_RADIUS).toBeCloseTo(4.2635e-5, 8);
  });
});
