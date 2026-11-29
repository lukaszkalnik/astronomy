import { describe, expect, it } from "vitest";
import { orrerySearch, parseOrreryUrl } from "./url";

describe("orrery URL state", () => {
  it("round-trips a moment to the minute", () => {
    const tMs = Date.UTC(2026, 11, 15, 20, 5);
    expect(orrerySearch(tMs)).toBe("?d=2026-12-15T20%3A05Z");
    expect(parseOrreryUrl(orrerySearch(tMs))).toEqual({ tMs });
  });

  it("writes nothing without a chosen moment", () => {
    expect(orrerySearch(null)).toBe("");
    expect(parseOrreryUrl("")).toEqual({});
  });

  it("ignores malformed or malicious values", () => {
    for (const q of [
      "?d=tomorrow",
      "?d=2026-02-30T10:00Z",
      "?d=3000-01-01",
      "?d=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E",
    ]) {
      expect(parseOrreryUrl(q)).toEqual({});
    }
  });
});

describe("orrery URL camera", () => {
  it("round-trips the camera (6 decimals of AU, 0.1°)", () => {
    const camera = { distance: 0.5512345678, azimuthDeg: -31.26, elevationDeg: 20.04 };
    const q = orrerySearch(null, camera);
    expect(q).toBe("?dist=0.551235&az=-31.3&el=20");
    const back = parseOrreryUrl(q).camera;
    expect(back?.distance).toBe(0.551235);
    expect(back?.azimuthDeg).toBeCloseTo(-31.3, 9);
    expect(back?.elevationDeg).toBe(20);
  });

  it("writes the moment first, then the camera", () => {
    const tMs = Date.UTC(2026, 11, 15, 20, 5);
    const camera = { distance: 0.00013, azimuthDeg: 180, elevationDeg: -85 };
    const q = orrerySearch(tMs, camera);
    expect(q).toBe("?d=2026-12-15T20%3A05Z&dist=0.00013&az=-180&el=-85");
    expect(parseOrreryUrl(q)).toEqual({
      tMs,
      camera: { distance: 0.00013, azimuthDeg: -180, elevationDeg: -85 },
    });
  });

  it("needs all three values, each valid and in range", () => {
    for (const q of [
      "?dist=0.5&az=10",
      "?dist=0.5&el=10",
      "?az=10&el=10",
      "?dist=7&az=10&el=10",
      "?dist=0.00001&az=10&el=10",
      "?dist=0.5&az=181&el=10",
      "?dist=0.5&az=10&el=86",
      "?dist=1e-3&az=10&el=10",
      "?dist=NaN&az=10&el=10",
      "?dist=0.5&az=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E&el=10",
    ]) {
      expect(parseOrreryUrl(q)).toEqual({});
    }
  });
});
