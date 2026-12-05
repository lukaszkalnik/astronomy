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
  /** Gap kept above and below other labels, px (default 2). */
  gapYPx?: number;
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
  const spaced = inflate(r, LABEL_GAP_X_PX, ob.gapYPx ?? LABEL_GAP_Y_PX);
  for (const o of ob.rects) if (rectsOverlap(spaced, o)) cost += RECT_PENALTY;
  const lineCost =
    LINE_PENALTY * countPointsIn(box, ob.lines) +
    (ob.soft ? SOFT_PENALTY * countPointsIn(box, ob.soft) : 0);
  // Lying along a line is never as bad as covering another label (task 0052).
  return cost + Math.min(lineCost, RECT_PENALTY - 1);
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

/**
 * A label keeps the spot it had in the last frame while that spot costs at
 * most this much more than the best one (a few line points, 10 per point) –
 * moving figures then do not make labels jump (task 0052, as the orrery's
 * `KEEP_SPOT_COST`, task 0039).
 */
export const KEEP_COST = 40;

/** A chosen candidate and its id (stable from frame to frame). */
export interface Chosen {
  rect: Rect;
  id: string;
}

function centreDist(a: Rect, b: Rect): number {
  return Math.hypot(a.x + a.w / 2 - (b.x + b.w / 2), a.y + a.h / 2 - (b.y + b.h / 2));
}

/** Extra distance (px) for a candidate on another side than the kept one: a label rather slides than flips. */
export const OTHER_GROUP_PX = 40;

/**
 * Extra distance (px) for a candidate in another lane of the same side (e.g.
 * 18 instead of 8 px above a path): a label rather slides along its lane than
 * nudges up and down between two lanes as a figure moves (task 0054).
 */
export const OTHER_LANE_PX = 20;

/** Names of the candidates, stable from frame to frame (same order as the candidates). */
export interface CandidateNames {
  /** E.g. "12/above" – default: the index. */
  ids?: readonly string[];
  /** Side or kind of each candidate, e.g. "above" (default: all alike). */
  groups?: readonly string[];
  /** Lane within the side, e.g. the offset from a path "-8" (default: all alike). */
  lanes?: readonly string[];
}

/**
 * {@link bestCandidate}, with memory: the candidate named `lastId` (the
 * label's spot in the last frame) wins while it is good enough: clear of
 * other labels, inside the bounds and at most {@link KEEP_COST} worse than
 * the best. If it is not, the good-enough candidate nearest to it wins (one
 * on another side counts {@link OTHER_GROUP_PX} further, one in another lane
 * {@link OTHER_LANE_PX}), so the label slides along instead of jumping across
 * the figure, flipping sides or nudging between lanes.
 */
export function keptCandidate(
  candidates: readonly Rect[],
  ob: Obstacles,
  lastId?: string,
  names: CandidateNames = {},
): Chosen | undefined {
  const idOf = (i: number): string => names.ids?.[i] ?? String(i);
  const groupOf = (i: number): string => names.groups?.[i] ?? "";
  const laneOf = (i: number): string => names.lanes?.[i] ?? "";
  const extra = (i: number): number =>
    groupOf(i) !== groupOf(lastIndex)
      ? OTHER_GROUP_PX
      : laneOf(i) !== laneOf(lastIndex)
        ? OTHER_LANE_PX
        : 0;
  const best = bestCandidate(candidates, ob);
  if (!best) return undefined;
  const bestIndex = candidates.indexOf(best);
  const lastIndex = candidates.findIndex((_, k) => idOf(k) === lastId);
  const last = candidates[lastIndex];
  if (!last || lastIndex === bestIndex) return { rect: best, id: idOf(bestIndex) };
  const limit = Math.min(labelCost(best, ob) + KEEP_COST, RECT_PENALTY - 1);
  let near = bestIndex;
  let nearDist = Infinity;
  candidates.forEach((c, i) => {
    const dist = centreDist(c, last) + extra(i);
    if (dist < nearDist && labelCost(c, ob) <= limit) [near, nearDist] = [i, dist];
  });
  const rect = candidates[near] ?? best;
  return { rect, id: idOf(near) };
}
