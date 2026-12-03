import { describe, expect, it } from "vitest";
import { rectsOverlap } from "../../lib/labelLayout";
import { aroundPoint, discRect, placeLabels } from "./labelPlacement";

const BOUNDS = { x: 0, y: 0, w: 400, h: 300 };
const SIZE = { w: 50, h: 14 };

describe("aroundPoint", () => {
  it("gives right, left, above, below, then the diagonals, each the gap away from the point", () => {
    const [right, left, above, below, upRight] = aroundPoint([100, 100], 10, SIZE);
    expect(upRight?.x).toBeCloseTo(100 + 10 * Math.SQRT1_2, 9);
    expect(right).toEqual({ x: 110, y: 93, w: 50, h: 14 });
    expect(left).toEqual({ x: 40, y: 93, w: 50, h: 14 });
    expect(above).toEqual({ x: 75, y: 76, w: 50, h: 14 });
    expect(below).toEqual({ x: 75, y: 110, w: 50, h: 14 });
  });
});

describe("placeLabels", () => {
  it("takes the first free candidate", () => {
    const placed = placeLabels(
      [{ key: "a", candidates: aroundPoint([100, 100], 10, SIZE) }],
      [],
      [],
      BOUNDS,
    );
    expect(placed.get("a")).toEqual({ x: 110, y: 93, w: 50, h: 14 });
  });

  it("moves a later label off an earlier one, and hides it when no spot is free", () => {
    const placed = placeLabels(
      [
        { key: "a", candidates: aroundPoint([100, 100], 10, SIZE) },
        { key: "b", candidates: aroundPoint([100, 100], 10, SIZE) },
        { key: "c", candidates: [{ x: 110, y: 93, w: 50, h: 14 }] },
        { key: "d", candidates: [{ x: 40, y: 93, w: 50, h: 14 }] },
      ],
      [],
      [],
      BOUNDS,
    );
    const a = placed.get("a");
    const b = placed.get("b");
    expect(a && b && rectsOverlap(a, b)).toBe(false);
    expect(placed.get("c")).toBeNull();
    expect(placed.get("d")).toBeNull();
  });

  it("keeps labels inside the figure and off obstacles, except a body's own features", () => {
    const disc = discRect([200, 150], 40);
    const onDisc = { x: 180, y: 140, w: 50, h: 14 };
    const placed = placeLabels(
      [
        { key: "edge", candidates: [{ x: 380, y: 10, w: 50, h: 14 }] },
        { key: "covered", candidates: [onDisc] },
        { key: "feature", candidates: [onDisc], onBody: "earth" },
      ],
      [{ rect: disc, body: "earth" }],
      [],
      BOUNDS,
    );
    expect(placed.get("edge")).toBeNull();
    expect(placed.get("covered")).toBeNull();
    expect(placed.get("feature")).toEqual(onDisc);
  });

  it("prefers a spot clear of lines", () => {
    const line: [number, number][] = Array.from({ length: 20 }, (_, i) => [110 + i * 3, 100]);
    const placed = placeLabels(
      [{ key: "a", candidates: aroundPoint([100, 100], 10, SIZE) }],
      [],
      line,
      BOUNDS,
    );
    expect(placed.get("a")?.x).toBe(40);
  });

  it("skips candidates the request's accept() turns down, and hides the label if none is left (task 0036)", () => {
    const candidates = aroundPoint([100, 100], 10, SIZE);
    const right = candidates[0];
    const placed = placeLabels(
      [
        { key: "a", candidates, accept: (c) => c !== right },
        { key: "b", candidates, accept: () => false },
      ],
      [],
      [],
      BOUNDS,
    );
    expect(placed.get("a")).toEqual(candidates[1]);
    expect(placed.get("b")).toBeNull();
  });

  it("keeps the spot a label had while it stays free, so labels do not jump (task 0039)", () => {
    const candidates = aroundPoint([100, 100], 10, SIZE);
    const kept = new Map<string, string>();
    // Last frame the label went left (the right side was taken).
    const blocker = { rect: candidates[0] ?? { x: 0, y: 0, w: 0, h: 0 } };
    placeLabels([{ key: "a", candidates }], [blocker], [], BOUNDS, kept);
    expect(kept.get("a")).toBe("1");
    // Now the right side is free again, but the label stays left …
    expect(placeLabels([{ key: "a", candidates }], [], [], BOUNDS, kept).get("a")).toEqual(
      candidates[1],
    );
    // … until its spot is taken.
    const left = { rect: candidates[1] ?? { x: 0, y: 0, w: 0, h: 0 } };
    expect(placeLabels([{ key: "a", candidates }], [left], [], BOUNDS, kept).get("a")).toEqual(
      candidates[0],
    );
    expect(kept.get("a")).toBe("0");
  });

  it("with preferFirst, goes back to the first spot as soon as it is free (task 0046)", () => {
    const candidates = aroundPoint([100, 100], 10, SIZE);
    const kept = new Map<string, string>();
    const first = { rect: candidates[0] ?? { x: 0, y: 0, w: 0, h: 0 } };
    const req = { key: "a", candidates, preferFirst: true };
    expect(placeLabels([req], [first], [], BOUNDS, kept).get("a")).toEqual(candidates[1]);
    expect(placeLabels([req], [], [], BOUNDS, kept).get("a")).toEqual(candidates[0]);
    // Among the other spots, keeping still holds: left kept while right is taken and above free.
    placeLabels([req], [first], [], BOUNDS, kept);
    expect(placeLabels([req], [first], [], BOUNDS, kept).get("a")).toEqual(candidates[1]);
  });

  it("names candidates by their ids when given", () => {
    const candidates = aroundPoint([100, 100], 10, SIZE);
    const kept = new Map([["a", "left"]]);
    const ids = ["right", "left", "up", "down", "ur", "dr", "ul", "dl"];
    const placed = placeLabels([{ key: "a", candidates, ids }], [], [], BOUNDS, kept);
    expect(placed.get("a")).toEqual(candidates[1]);
  });
});
