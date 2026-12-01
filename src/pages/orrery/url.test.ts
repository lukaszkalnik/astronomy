import { describe, expect, it } from "vitest";
import type { OrbitCamera } from "./state";
import { orrerySearch as search, parseOrreryUrl, viewFromUrl, type OrreryLink } from "./url";
import { orbitView, surfaceView } from "./view";

const NONE: OrreryLink = { tMs: null, view: null, location: null, enlargeSky: false };
const orrerySearch = (tMs: number | null, camera?: OrbitCamera): string =>
  search({ ...NONE, tMs, view: camera ? orbitView(camera) : null });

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

describe("orrery URL surface view, place and sky size (task 0029)", () => {
  const orbit = { distance: 0.00013, azimuthDeg: 40, elevationDeg: 10 };
  const look = { lookAzDeg: 135.04, lookAltDeg: 20, fovDeg: 35.55 };

  it("round-trips a surface view with its place", () => {
    const q = search({
      tMs: null,
      view: surfaceView(orbit, look),
      location: { latDeg: -33.87, lonDeg: 151.21 },
      enlargeSky: true,
    });
    expect(q).toBe("?dist=0.00013&az=40&el=10&desc=1&laz=135&lalt=20&fov=35.6&place=sydney&big=1");
    const u = parseOrreryUrl(q);
    expect(u.location).toEqual({ latDeg: -33.87, lonDeg: 151.21 });
    expect(u.enlargeSky).toBe(true);
    const v = viewFromUrl(u);
    expect(v?.descent).toBe(1);
    expect(v?.look).toEqual({ lookAzDeg: 135, lookAltDeg: 20, fovDeg: 35.6 });
  });

  it("keeps a small descent and writes free coordinates", () => {
    const q = search({
      ...NONE,
      view: { orbit, descent: 0.0002, look },
      location: { latDeg: 12.345, lonDeg: -3.5 },
    });
    expect(q).toContain("desc=0.001");
    expect(q).toContain("lat=12.35&lon=-3.5");
    expect(viewFromUrl(parseOrreryUrl(q))?.descent).toBe(0.001);
  });

  it("leaves the descent out of an orbit view and without a camera", () => {
    expect(search({ ...NONE, view: orbitView(orbit) })).not.toContain("desc");
    expect(parseOrreryUrl("?desc=1&laz=10&lalt=10&fov=30").descent).toBeUndefined();
    expect(viewFromUrl(parseOrreryUrl("?desc=1&laz=10&lalt=10&fov=30"))).toBeUndefined();
  });

  it("needs all four descent values, valid and in range", () => {
    const cam = "?dist=0.00013&az=40&el=10";
    for (const rest of [
      "&desc=1&laz=10&lalt=10",
      "&desc=0&laz=10&lalt=10&fov=30",
      "&desc=1.5&laz=10&lalt=10&fov=30",
      "&desc=1&laz=-1&lalt=10&fov=30",
      "&desc=1&laz=10&lalt=-11&fov=30",
      "&desc=1&laz=10&lalt=10&fov=201",
      "&desc=1&laz=10&lalt=10&fov=1",
      "&desc=1&laz=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E&lalt=10&fov=30",
    ]) {
      expect(parseOrreryUrl(cam + rest).descent).toBeUndefined();
      expect(parseOrreryUrl(cam + rest).camera).toBeDefined();
    }
  });

  it("reads big only as 1, and a malicious place not at all", () => {
    expect(parseOrreryUrl("?big=true").enlargeSky).toBeUndefined();
    expect(parseOrreryUrl("?place=%3Cscript%3E").location).toBeUndefined();
    expect(parseOrreryUrl("?lat=50").location).toEqual({ latDeg: 50 });
  });
});
