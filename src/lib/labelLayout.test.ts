import { describe, expect, it } from "vitest";
import {
  bestCandidate,
  countPointsIn,
  inflate,
  KEEP_COST,
  keptCandidate,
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
  it("ranks any amount of line below covering a label", () => {
    const dense = samplePolyline(
      [
        [0, 15],
        [200, 15],
      ],
      0.5,
    );
    const alongLine = labelCost({ x: 10, y: 10, w: 80, h: 10 }, { ...ob, lines: dense });
    expect(alongLine).toBeLessThan(labelCost({ x: 90, y: 5, w: 20, h: 10 }, ob));
  });
  it("keeps a word space beside other labels", () => {
    // 4 px left of the other label: clear geometrically, but too close.
    expect(labelCost({ x: 76, y: 5, w: 20, h: 10 }, ob)).toBeGreaterThan(0);
    expect(labelCost({ x: 70, y: 5, w: 20, h: 10 }, ob)).toBe(0);
    // 3 px below another label: clear by default, too close with a 4 px gap.
    const below = { x: 100, y: 23, w: 20, h: 10 };
    expect(labelCost(below, ob)).toBe(0);
    expect(labelCost(below, { ...ob, gapYPx: 4 })).toBeGreaterThan(0);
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

describe("kept spots (task 0052)", () => {
  const ob: Obstacles = { rects: [], lines: [], bounds: BOUNDS };
  const left = { x: 10, y: 10, w: 20, h: 10 };
  const right = { x: 120, y: 10, w: 20, h: 10 };
  const ids = ["left", "right"];

  it("takes the best candidate without a last spot, and names it", () => {
    expect(keptCandidate([left, right], ob)).toEqual({ rect: left, id: "0" });
    expect(keptCandidate([left, right], ob, undefined, { ids })).toEqual({
      rect: left,
      id: "left",
    });
    expect(keptCandidate([], ob, "left", { ids })).toBeUndefined();
  });
  it("keeps the last spot by its id, wherever it moved", () => {
    const moved = { ...right, x: 60, y: 70 };
    expect(keptCandidate([left, moved], ob, "right", { ids })).toEqual({
      rect: moved,
      id: "right",
    });
    // Default ids are the indices.
    expect(keptCandidate([left, right], ob, "1")?.rect).toBe(right);
  });
  it("moves on when the old spot is taken by another label", () => {
    const taken: Obstacles = { ...ob, rects: [{ x: 118, y: 8, w: 30, h: 15 }] };
    expect(keptCandidate([left, right], taken, "right", { ids })?.id).toBe("left");
  });
  it("tolerates a few line points, but not more than KEEP_COST", () => {
    const fewPts = Array.from({ length: KEEP_COST / 10 }, (_, i): [number, number] => [
      125 + i,
      15,
    ]);
    expect(keptCandidate([left, right], { ...ob, lines: fewPts }, "right", { ids })?.id).toBe(
      "right",
    );
    const manyPts: [number, number][] = [...fewPts, [135, 15]];
    expect(keptCandidate([left, right], { ...ob, lines: manyPts }, "right", { ids })?.id).toBe(
      "left",
    );
  });
  it("slides to the nearest good spot, on its own side first", () => {
    const blocked: Obstacles = { ...ob, rects: [{ x: 60, y: 30, w: 20, h: 10 }] };
    const old = { x: 60, y: 30, w: 20, h: 10 };
    const nearOther = { x: 60, y: 50, w: 20, h: 10 }; // 20 px, other side
    const nearSame = { x: 95, y: 30, w: 20, h: 10 }; // 35 px, same side
    const names = { ids: ["old", "far", "other", "same"], groups: ["a", "a", "b", "a"] };
    const cands = [old, left, nearOther, nearSame];
    expect(keptCandidate(cands, blocked, "old", names)?.id).toBe("same");
    // Without sides the nearest wins.
    expect(keptCandidate(cands, blocked, "old", { ids: names.ids })?.id).toBe("other");
  });
  it("slides along its lane rather than nudging to another lane (task 0054)", () => {
    const blocked: Obstacles = { ...ob, rects: [{ x: 60, y: 30, w: 20, h: 10 }] };
    const old = { x: 60, y: 30, w: 20, h: 10 };
    const otherLane = { x: 60, y: 14, w: 20, h: 10 }; // 16 px up, other lane
    const sameLane = { x: 90, y: 30, w: 20, h: 10 }; // 30 px along, same lane
    const names = { ids: ["old", "up", "along"], groups: ["a", "a", "a"], lanes: ["8", "18", "8"] };
    const cands = [old, otherLane, sameLane];
    expect(keptCandidate(cands, blocked, "old", names)?.id).toBe("along");
    // Without lanes the nearest wins.
    expect(keptCandidate(cands, blocked, "old", { ids: names.ids })?.id).toBe("up");
  });
  it("never keeps a spot outside the bounds or one that is gone", () => {
    const outside = { x: 190, y: 10, w: 20, h: 10 };
    expect(keptCandidate([left, outside], ob, "right", { ids })?.id).toBe("left");
    expect(keptCandidate([left], ob, "right", { ids })?.id).toBe("left");
  });
});
