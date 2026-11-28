import { describe, expect, it } from "vitest";
import {
  bestCandidate,
  countPointsIn,
  inflate,
  labelCost,
  rectInside,
  rectsOverlap,
  samplePolyline,
  textRect,
  type Obstacles,
} from "./labelLayout";

const BOUNDS = { x: 0, y: 0, w: 200, h: 100 };

describe("geometry", () => {
  it("builds a text box from the baseline", () => {
    expect(textRect(10, 50, 30, 10)).toEqual({ x: 10, y: 42, w: 30, h: 10.5 });
  });
  it("inflates by separate x and y padding", () => {
    expect(inflate({ x: 10, y: 10, w: 5, h: 5 }, 2)).toEqual({ x: 8, y: 8, w: 9, h: 9 });
    expect(inflate({ x: 10, y: 10, w: 5, h: 5 }, 3, 1)).toEqual({ x: 7, y: 9, w: 11, h: 7 });
  });
  it("detects overlap but not touching edges", () => {
    const a = { x: 0, y: 0, w: 10, h: 10 };
    expect(rectsOverlap(a, { x: 9, y: 9, w: 5, h: 5 })).toBe(true);
    expect(rectsOverlap(a, { x: 10, y: 0, w: 5, h: 5 })).toBe(false);
    expect(rectsOverlap(a, { x: 0, y: 20, w: 5, h: 5 })).toBe(false);
  });
  it("checks containment", () => {
    expect(rectInside({ x: 1, y: 1, w: 5, h: 5 }, BOUNDS)).toBe(true);
    expect(rectInside({ x: 198, y: 1, w: 5, h: 5 }, BOUNDS)).toBe(false);
    expect(rectInside({ x: 1, y: -1, w: 5, h: 5 }, BOUNDS)).toBe(false);
  });
  it("counts points inside, edges included", () => {
    const pts = [
      [0, 0],
      [5, 5],
      [10, 10],
      [11, 5],
    ] as const;
    expect(countPointsIn({ x: 0, y: 0, w: 10, h: 10 }, pts)).toBe(3);
  });
});

describe("samplePolyline", () => {
  it("fills long segments so no gap exceeds the step", () => {
    const pts = samplePolyline(
      [
        [0, 0],
        [10, 0],
        [10, 3],
      ],
      2,
    );
    expect(pts[0]).toEqual([0, 0]);
    expect(pts.at(-1)).toEqual([10, 3]);
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1] ?? [0, 0], pts[i] ?? [0, 0]];
      expect(Math.hypot(b[0] - a[0], b[1] - a[1])).toBeLessThanOrEqual(2);
    }
    expect(pts).toHaveLength(8); // 0,2,4,6,8,10 + 1.5 + 3
  });
  it("keeps single points and empty input", () => {
    expect(samplePolyline([[1, 2]], 2)).toEqual([[1, 2]]);
    expect(samplePolyline([], 2)).toEqual([]);
  });
});

describe("label placement", () => {
  const line = samplePolyline(
    [
      [0, 50],
      [200, 50],
    ],
    2,
  );
  const ob: Obstacles = { rects: [{ x: 100, y: 0, w: 20, h: 20 }], lines: line, bounds: BOUNDS };

  it("costs nothing when clear, and ranks out of bounds > label > line > soft", () => {
    expect(labelCost({ x: 10, y: 10, w: 20, h: 10 }, ob)).toBe(0);
    const outside = labelCost({ x: -5, y: 10, w: 20, h: 10 }, ob);
    const onLabel = labelCost({ x: 90, y: 5, w: 20, h: 10 }, ob);
    const onLine = labelCost({ x: 10, y: 45, w: 20, h: 10 }, ob);
    const onSoft = labelCost({ x: 10, y: 10, w: 20, h: 10 }, { ...ob, soft: [[15, 15]] });
    expect(outside).toBeGreaterThan(onLabel);
    expect(onLabel).toBeGreaterThan(onLine);
    expect(onLine).toBeGreaterThan(onSoft);
    expect(onSoft).toBe(1);
  });
  it("keeps a word space beside other labels", () => {
    // 4 px left of the other label: clear geometrically, but too close.
    expect(labelCost({ x: 76, y: 5, w: 20, h: 10 }, ob)).toBeGreaterThan(0);
    expect(labelCost({ x: 70, y: 5, w: 20, h: 10 }, ob)).toBe(0);
  });
  it("takes the first clear candidate, else the cheapest", () => {
    const blocked = { x: 10, y: 45, w: 20, h: 10 };
    const clearA = { x: 10, y: 10, w: 20, h: 10 };
    const clearB = { x: 10, y: 70, w: 20, h: 10 };
    expect(bestCandidate([blocked, clearA, clearB], ob)).toBe(clearA);
    const worse = { x: 0, y: 40, w: 60, h: 20 };
    expect(bestCandidate([worse, blocked], ob)).toBe(blocked);
    expect(bestCandidate([], ob)).toBeUndefined();
  });
});
