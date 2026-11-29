import { describe, expect, it } from "vitest";
import { DEG_PER_RAD, normDeg, RAD_PER_DEG, wrapDeg180 } from "./angles";

describe("normDeg", () => {
  it("keeps angles already in [0, 360)", () => {
    expect(normDeg(0)).toBe(0);
    expect(normDeg(123.5)).toBe(123.5);
  });

  it("wraps angles of 360 and above", () => {
    expect(normDeg(360)).toBe(0);
    expect(normDeg(725)).toBe(5);
  });

  it("wraps negative angles", () => {
    expect(normDeg(-10)).toBe(350);
    expect(normDeg(-360)).toBe(0);
    expect(normDeg(-0)).toBe(0);
    // -1e-15 + 360 rounds to 360 in floating point: must still be < 360.
    expect(normDeg(-1e-15)).toBe(0);
  });

  it("runs with the Europe/Berlin timezone", () => {
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe("Europe/Berlin");
  });
});

describe("wrapDeg180", () => {
  it("maps to [−180, 180)", () => {
    expect(wrapDeg180(0)).toBe(0);
    expect(wrapDeg180(179)).toBe(179);
    expect(wrapDeg180(180)).toBe(-180);
    expect(wrapDeg180(-180)).toBe(-180);
    expect(wrapDeg180(190)).toBe(-170);
    expect(wrapDeg180(-190)).toBe(170);
  });

  it("gives the short way round across North (azimuth wrap-around)", () => {
    expect(wrapDeg180(5 - 355)).toBe(10);
    expect(wrapDeg180(355 - 5)).toBe(-10);
  });
});

describe("unit constants", () => {
  it("are reciprocal", () => {
    expect(RAD_PER_DEG * DEG_PER_RAD).toBeCloseTo(1, 15);
    expect(180 * RAD_PER_DEG).toBe(Math.PI);
  });
});
