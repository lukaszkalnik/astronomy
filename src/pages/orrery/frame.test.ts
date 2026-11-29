import { describe, expect, it } from "vitest";
import { cross, earthOrientation, mulMat3Vec3, type Vec3 } from "../../lib/astro";
import {
  fromRenderFrame,
  localToRenderFrame,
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

describe("fromRenderFrame", () => {
  it("undoes toRenderFrame", () => {
    close(fromRenderFrame(toRenderFrame([0.3, -1.2, 2.5])), [0.3, -1.2, 2.5]);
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

describe("localToRenderFrame", () => {
  it("maps east, north, up to x, −z, y and stays right-handed", () => {
    close(localToRenderFrame([1, 0, 0]), [1, 0, 0]);
    close(localToRenderFrame([0, 1, 0]), [0, 0, -1]);
    close(localToRenderFrame([0, 0, 1]), [0, 1, 0]);
    // east × north = up in both frames.
    close(
      cross(localToRenderFrame([1, 0, 0]), localToRenderFrame([0, 1, 0])),
      localToRenderFrame([0, 0, 1]),
    );
  });
});
