import { describe, expect, it } from "vitest";
import { sphereGridPositions } from "./sphereGrid";

describe("sphereGridPositions", () => {
  const pos = sphereGridPositions(2, 30, 96);

  it("has whole segments: 5 latitude circles and 12 half meridians", () => {
    expect(pos.length % 6).toBe(0);
    const segments = pos.length / 6;
    expect(segments).toBe(5 * 96 + 12 * 48);
  });

  it("puts every point on the sphere", () => {
    for (let i = 0; i < pos.length; i += 3) {
      expect(Math.hypot(pos[i] ?? 0, pos[i + 1] ?? 0, pos[i + 2] ?? 0)).toBeCloseTo(2, 12);
    }
  });

  it("has the equator in the y = 0 plane and the poles on the y axis", () => {
    const ys = new Set<number>();
    for (let i = 1; i < pos.length; i += 3) ys.add(Math.round((pos[i] ?? 0) * 1e9) / 1e9);
    expect(ys.has(0)).toBe(true);
    expect(Math.max(...ys)).toBeCloseTo(2, 9);
    expect(Math.min(...ys)).toBeCloseTo(-2, 9);
  });
});
