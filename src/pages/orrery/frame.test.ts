import { describe, expect, it } from "vitest";
import { cross, earthOrientation, mulMat3Vec3, type Vec3 } from "../../lib/astro";
import {
  cameraOffsetWorld,
  fitDistanceAu,
  renderPixelRatio,
  rotationToRenderFrame,
  toRenderFrame,
} from "./frame";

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

describe("rotationToRenderFrame", () => {
  it("turns render vectors like the world rotation turns world vectors", () => {
    const m = earthOrientation(Date.UTC(2026, 2, 20, 6, 30)).earthToEcliptic;
    const r = rotationToRenderFrame(m);
    for (const v of [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
      [0.3, -0.5, 0.8],
    ] as Vec3[]) {
      close(mulMat3Vec3(r, toRenderFrame(v)), toRenderFrame(mulMat3Vec3(m, v)));
    }
  });

  it("puts the sphere's +y axis (North Pole) on the Earth's axis", () => {
    const o = earthOrientation(Date.UTC(2026, 5, 21, 12));
    close(mulMat3Vec3(rotationToRenderFrame(o.earthToEcliptic), [0, 1, 0]), toRenderFrame(o.axis));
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

describe("fitDistanceAu", () => {
  const rad = (deg: number): number => (deg * Math.PI) / 180;

  it("backs off on narrow views: the circle's edge touches the side", () => {
    const wide = fitDistanceAu(1.35, 1.8, 40, 25);
    const narrow = fitDistanceAu(1.35, 0.9, 40, 25);
    expect(narrow).toBeGreaterThan(wide);
    const halfH = Math.atan(Math.tan(rad(20)) * 0.9);
    expect(Math.asin(1.35 / narrow)).toBeCloseTo(halfH, 12);
  });

  it("is limited by the foreshortened height when seen from high above", () => {
    const d = fitDistanceAu(1, 3, 40, 90);
    expect(d).toBeCloseTo(1 / Math.sin(rad(20)), 12);
  });

  it("treats a missing aspect as square", () => {
    expect(fitDistanceAu(1, 0, 40, 25)).toBeCloseTo(fitDistanceAu(1, 1, 40, 25), 12);
  });
});
