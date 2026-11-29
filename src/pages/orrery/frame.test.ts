import { describe, expect, it } from "vitest";
import { cross, OBLIQUITY_J2000_DEG, type Vec3 } from "../../lib/astro";
import { cameraOffsetWorld, earthAxisWorld, renderPixelRatio, toRenderFrame } from "./frame";

const close = (a: Vec3, b: Vec3): void => {
  a.forEach((v, i) => expect(v).toBeCloseTo(b[i] ?? Number.NaN, 12));
};

describe("toRenderFrame", () => {
  it("maps ecliptic z-up to three.js y-up", () => {
    close(toRenderFrame([1, 0, 0]), [1, 0, 0]);
    close(toRenderFrame([0, 1, 0]), [0, 0, -1]);
    close(toRenderFrame([0, 0, 1]), [0, 1, 0]);
  });

  it("keeps the frame right-handed", () => {
    const x = toRenderFrame([1, 0, 0]);
    const y = toRenderFrame([0, 1, 0]);
    close(cross(x, y), toRenderFrame([0, 0, 1]));
  });
});

describe("cameraOffsetWorld", () => {
  it("places the camera by distance, azimuth and elevation", () => {
    close(cameraOffsetWorld({ distance: 2, azimuthDeg: 0, elevationDeg: 0 }), [2, 0, 0]);
    close(cameraOffsetWorld({ distance: 2, azimuthDeg: 90, elevationDeg: 0 }), [0, 2, 0]);
    close(cameraOffsetWorld({ distance: 3, azimuthDeg: 45, elevationDeg: 90 }), [0, 0, 3]);
    const o = cameraOffsetWorld({ distance: 5, azimuthDeg: 123, elevationDeg: -30 });
    expect(Math.hypot(...o)).toBeCloseTo(5, 12);
    expect(o[2]).toBeCloseTo(-2.5, 12);
  });
});

describe("earthAxisWorld", () => {
  it("is a unit vector tilted by ε from the ecliptic pole towards ecliptic longitude 90°", () => {
    const a = earthAxisWorld(OBLIQUITY_J2000_DEG);
    expect(Math.hypot(...a)).toBeCloseTo(1, 12);
    expect(a[0]).toBeCloseTo(0, 12);
    expect(a[1]).toBeGreaterThan(0);
    expect((Math.acos(a[2]) * 180) / Math.PI).toBeCloseTo(OBLIQUITY_J2000_DEG, 10);
  });
});

describe("renderPixelRatio", () => {
  it("caps HiDPI screens at 2 and never goes below 1", () => {
    expect(renderPixelRatio(1)).toBe(1);
    expect(renderPixelRatio(1.5)).toBe(1.5);
    expect(renderPixelRatio(2.625)).toBe(2);
    expect(renderPixelRatio(0.5)).toBe(1);
    expect(renderPixelRatio(Number.NaN)).toBe(1);
  });
});
