/**
 * Pure helpers to place figure labels so they do not overlap each other or
 * the drawn lines (task 0024). Coordinates are CSS pixels, y downwards.
 */

export type Pt = readonly [number, number];

/** Axis-aligned rectangle: left, top, width, height. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Box of a single-line label drawn with `textBaseline = "alphabetic"` and
 * `textAlign = "left"` at (x, baselineY), `px` font size: ascent ≈ 0.8 em,
 * descent ≈ 0.25 em.
 */
export function textRect(x: number, baselineY: number, width: number, px: number): Rect {
  return { x, y: baselineY - px * 0.8, w: width, h: px * 1.05 };
}

/** Grow a rectangle by `padX` left and right, `padY` (default: `padX`) top and bottom. */
export function inflate(r: Rect, padX: number, padY = padX): Rect {
  return { x: r.x - padX, y: r.y - padY, w: r.w + 2 * padX, h: r.h + 2 * padY };
}

export function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** True if `inner` lies completely inside `outer`. */
export function rectInside(inner: Rect, outer: Rect): boolean {
  return (
    inner.x >= outer.x &&
    inner.y >= outer.y &&
    inner.x + inner.w <= outer.x + outer.w &&
    inner.y + inner.h <= outer.y + outer.h
  );
}

/** Number of points inside the rectangle. */
export function countPointsIn(r: Rect, pts: readonly Pt[]): number {
  let n = 0;
  for (const [x, y] of pts) if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) n++;
  return n;
}

/**
 * Points along a polyline, at most `stepPx` apart, so a line can be tested
 * against label boxes with {@link countPointsIn}.
 */
export function samplePolyline(pts: readonly Pt[], stepPx: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length; i++) {
    const b = pts[i];
    if (!b) continue;
    const a = pts[i - 1];
    if (a) {
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / stepPx);
      for (let k = 1; k < n; k++)
        out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
    }
    out.push(b);
  }
  return out;
}

/** What a label must keep clear of, with the penalty for each kind. */
export interface Obstacles {
  /** Other labels and boxes: overlapping one is worst. */
  rects: readonly Rect[];
  /** Points of drawn lines: each one under the label costs a little. */
  lines: readonly Pt[];
  /** Points of faint lines (e.g. an outline): crossing them is allowed but avoided. */
  soft?: readonly Pt[];
  /** The label must stay inside this area. */
  bounds: Rect;
}

const RECT_PENALTY = 1000;
const LINE_PENALTY = 10;
const SOFT_PENALTY = 1;
/** Gap kept to other labels: a word space sideways, so two labels never read as one. */
const LABEL_GAP_X_PX = 6;
const LABEL_GAP_Y_PX = 2;
const OUT_OF_BOUNDS_PENALTY = 100_000;

/** Cost of a label box: 0 when it is clear of everything. */
export function labelCost(r: Rect, ob: Obstacles, pad = 1.5): number {
  const box = inflate(r, pad);
  let cost = rectInside(r, ob.bounds) ? 0 : OUT_OF_BOUNDS_PENALTY;
  const spaced = inflate(r, LABEL_GAP_X_PX, LABEL_GAP_Y_PX);
  for (const o of ob.rects) if (rectsOverlap(spaced, o)) cost += RECT_PENALTY;
  cost += LINE_PENALTY * countPointsIn(box, ob.lines);
  return cost + (ob.soft ? SOFT_PENALTY * countPointsIn(box, ob.soft) : 0);
}

/**
 * The first candidate with the lowest cost (candidates are in order of
 * preference, so a clear first choice always wins). Undefined if empty.
 */
export function bestCandidate(candidates: readonly Rect[], ob: Obstacles): Rect | undefined {
  let best: Rect | undefined;
  let bestCost = Infinity;
  for (const c of candidates) {
    const cost = labelCost(c, ob);
    if (cost < bestCost) [best, bestCost] = [c, cost];
    if (cost === 0) break;
  }
  return best;
}
