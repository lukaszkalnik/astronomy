/**
 * Placement of the figure's labels (task 0030): each label gets candidate
 * boxes (in order of preference) next to the point it names; labels are
 * placed in priority order, each in its first candidate that is inside the
 * figure and clear of the boxes placed before it and of the obstacles (preset
 * chips, scale badge, the discs of the bodies). A label without such a spot
 * is hidden – labels never overlap each other, a control or a body. Lines
 * (orbits, axis) may be crossed, but a spot clear of them is preferred.
 * Pure, CSS pixels, y downwards; built on src/lib/labelLayout.ts.
 */
import { labelCost, type Pt, type Rect } from "../../lib/labelLayout";

/** Width and height of a label's box, CSS px. */
export interface Size {
  w: number;
  h: number;
}

/** An area labels must keep clear of; `body` names a body whose own labels may lie on it. */
export interface Obstacle {
  rect: Rect;
  body?: string;
}

export interface LabelRequest<K extends string = string> {
  key: K;
  /** Candidate boxes, best first. */
  candidates: readonly Rect[];
  /**
   * Names of the candidates (same order), stable from frame to frame – e.g.
   * "right of the Earth" – so the spot a label had can be kept (task 0039).
   * Default: the candidate's index.
   */
  ids?: readonly string[];
  /** A body this label marks a feature of (terminator, observer): its disc is no obstacle for it. */
  onBody?: string;
  /**
   * Extra check of a candidate that would otherwise be chosen (e.g. an orbit
   * label must not sit nearer the other orbit); run lazily, as it may be costly.
   */
  accept?: (candidate: Rect) => boolean;
  /**
   * The first candidate is where the label belongs (a compass point above
   * the horizon): it wins whenever it is entirely free, even over the spot
   * the label kept from the last frame (task 0046). Keeping still holds
   * among the other candidates.
   */
  preferFirst?: boolean;
}

/** Room for a label: other boxes and the figure's edge (`labelCost` adds a word space). */
const BLOCKED_COST = 1000;
/**
 * A label keeps the spot it had while that spot stays free of other boxes
 * and costs at most this much more than the best one (a few line points,
 * `labelCost` counts 10 per point): moving things then do not make labels
 * jump from side to side every frame (task 0039).
 */
export const KEEP_SPOT_COST = 40;

/**
 * Boxes of `size` around a point: right, left, above, below, then the four
 * diagonals, each `gapPx` from the point (the gap is a body's radius plus a
 * margin, so the box stays off the disc).
 */
export function aroundPoint(p: Pt, gapPx: number, size: Size): Rect[] {
  const [x, y] = p;
  const { w, h } = size;
  // Diagonals: the box's corner on the circle of radius gap at 45°.
  const d = gapPx * Math.SQRT1_2;
  return [
    { x: x + gapPx, y: y - h / 2, w, h },
    { x: x - gapPx - w, y: y - h / 2, w, h },
    { x: x - w / 2, y: y - gapPx - h, w, h },
    { x: x - w / 2, y: y + gapPx, w, h },
    { x: x + d, y: y - d - h, w, h },
    { x: x + d, y: y + d, w, h },
    { x: x - d - w, y: y - d - h, w, h },
    { x: x - d - w, y: y + d, w, h },
  ];
}

/** A square box around a disc of `radiusPx` at `p` (an obstacle for labels). */
export function discRect(p: Pt, radiusPx: number): Rect {
  const [x, y] = p;
  return { x: x - radiusPx, y: y - radiusPx, w: 2 * radiusPx, h: 2 * radiusPx };
}

/**
 * Place `requests` in order (the first wins a contested spot). Returns the
 * chosen box per key, or null for a label that has no free spot. `kept`
 * (optional, read and updated) remembers the spot each label had in the last
 * frame: a label stays there while the spot is still good enough (see
 * `KEEP_SPOT_COST`), unless it has `preferFirst` and its first spot is free.
 */
export function placeLabels<K extends string>(
  requests: readonly LabelRequest<K>[],
  obstacles: readonly Obstacle[],
  lines: readonly Pt[],
  bounds: Rect,
  kept?: Map<K, string>,
): Map<K, Rect | null> {
  const placed: Rect[] = [];
  const out = new Map<K, Rect | null>();
  for (const req of requests) {
    const rects = [
      ...placed,
      ...obstacles.filter((o) => o.body === undefined || o.body !== req.onBody).map((o) => o.rect),
    ];
    const ob = { rects, lines, bounds };
    const idOf = (i: number): string => req.ids?.[i] ?? String(i);
    let best = -1;
    let bestCost = BLOCKED_COST;
    req.candidates.forEach((c, i) => {
      if (bestCost === 0) return;
      const cost = labelCost(c, ob);
      if (cost >= bestCost || (req.accept && !req.accept(c))) return;
      [best, bestCost] = [i, cost];
    });
    const lastId = kept?.get(req.key);
    const firstFree = req.preferFirst === true && best === 0 && bestCost === 0;
    if (lastId !== undefined && best >= 0 && idOf(best) !== lastId && !firstFree) {
      const i = req.candidates.findIndex((_, k) => idOf(k) === lastId);
      const c = req.candidates[i];
      if (c) {
        const cost = labelCost(c, ob);
        if (
          cost < BLOCKED_COST &&
          cost <= bestCost + KEEP_SPOT_COST &&
          (!req.accept || req.accept(c))
        ) {
          best = i;
        }
      }
    }
    const box = req.candidates[best] ?? null;
    out.set(req.key, box);
    if (box) {
      placed.push(box);
      kept?.set(req.key, idOf(best));
    } else {
      kept?.delete(req.key);
    }
  }
  return out;
}
