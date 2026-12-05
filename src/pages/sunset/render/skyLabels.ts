/**
 * Placement of the text labels in the sky figure (task 0024): each label takes
 * the first of its candidate spots that is clear of the other labels, the
 * close-up box and the drawn paths. Every candidate has an id that stays the
 * same while the camera moves; with `lastId` (the spot it had in the last
 * frame) a label stays there while that is still good enough (task 0052).
 */

import { fitLabelLines, fitLabelText, setLabelFont } from "../../../lib/canvas";
import {
  keptCandidate,
  textRect,
  type Obstacles,
  type Pt,
  type Rect,
} from "../../../lib/labelLayout";

export const LABEL_PX = 10;
const LABEL_WEIGHT = 500;
/** Gap between a point and the label next to it. */
const GAP_PX = 7;

export interface PlacedLabel {
  text: string;
  rect: Rect;
  /** Which candidate it took (stable from frame to frame). */
  id: string;
}

/** A point of a path on screen, named by its sample on the 3D path (stable while the camera moves). */
export interface Anchor {
  at: Pt;
  id: string;
}

/** Baseline of a label placed by this module (text drawn left-aligned). */
export function baseline(l: PlacedLabel): number {
  return l.rect.y + LABEL_PX * 0.8;
}

/** Box of a centred text drawn with `textBaseline = "middle"`. */
export function middleTextRect(cx: number, cy: number, width: number, px: number): Rect {
  return { x: cx - width / 2, y: cy - px * 0.6, w: width, h: px * 1.2 };
}

/**
 * Name a daily path (task 0023): centred above its top-most point on screen
 * (the default), else above or below any other point of the path.
 */
export function placePathLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  path: readonly Anchor[],
  w: number,
  ob: Obstacles,
  lastId?: string,
): PlacedLabel | undefined {
  if (!path.length) return undefined;
  setLabelFont(ctx, LABEL_PX, LABEL_WEIGHT);
  const label = fitLabelText(ctx, text, w - 8, LABEL_PX, LABEL_WEIGHT);
  const tw = ctx.measureText(label).width;
  const left = (x: number): number => Math.min(Math.max(x - tw / 2, 4), w - tw - 4);
  // Only points on screen: a label clamped in from an off-screen point would
  // sit in a corner, far from its path (task 0052).
  const { x: bx, y: by, w: bw, h: bh } = ob.bounds;
  const onScreen = path.filter(
    ({ at: [x, y] }) => x >= bx && x <= bx + bw && y >= by && y <= by + bh,
  );
  const byHeight = onScreen.sort((a, b) => a.at[1] - b.at[1]);
  // Above the path first (8 px, then 18 px clear), then below it; centred on
  // a point first, then beside it (a steep path runs through a centred
  // label, task 0045).
  const cands: Rect[] = [];
  const ids: string[] = [];
  const groups: string[] = [];
  const lanes: string[] = [];
  for (const side of [0, -1, 1]) {
    for (const dy of [-8, -18, 8 + LABEL_PX * 0.8]) {
      for (const { at, id } of byHeight) {
        cands.push(textRect(left(at[0] + side * (tw / 2 + GAP_PX)), at[1] + dy, tw, LABEL_PX));
        ids.push(`${id}/${String(side)}/${String(dy)}`);
        // Above or below the path: the label slides along its side (task 0052).
        groups.push(dy < 0 ? "above" : "below");
        // …and keeps its distance from it rather than nudging up and down (task 0054).
        lanes.push(String(dy));
      }
    }
  }
  const chosen = keptCandidate(cands, ob, lastId, { ids, groups, lanes });
  return chosen && { text: label, ...chosen };
}

/**
 * Horizon label, centred on the first of `spots` (in order of preference)
 * that is clear of the paths and the other labels; else just below or above
 * one of them (a horizon seen edge-on is a line through all spots, task 0054).
 * `spots` alternate left and right of the view direction.
 */
export function placeHorizonLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  spots: readonly Pt[],
  w: number,
  ob: Obstacles,
  lastId?: string,
): PlacedLabel | undefined {
  const label = fitLabelText(ctx, text, w / 2, LABEL_PX, LABEL_WEIGHT);
  const tw = ctx.measureText(label).width;
  // Baselines: on the spot, text top GAP_PX below it, text bottom GAP_PX above it.
  const offsets = [0, GAP_PX + LABEL_PX * 0.8, -GAP_PX - LABEL_PX * 0.25];
  const chosen = keptCandidate(
    offsets.flatMap((dy) => spots.map(([x, y]) => textRect(x - tw / 2, y + dy, tw, LABEL_PX))),
    ob,
    lastId,
    {
      // Spots come in pairs left / right of the view: the label keeps its side and row.
      groups: offsets.flatMap(() => spots.map((_, i) => String(i % 2))),
      lanes: offsets.flatMap((dy) => spots.map(() => String(dy))),
    },
  );
  return chosen && { text: label, ...chosen };
}

/** Candidate boxes of width `tw` next to a point: right, left, above, below, the diagonals, then further away. */
function nearPointCandidates([x, y]: Pt, tw: number): Rect[] {
  const cands: Rect[] = [];
  for (const k of [1, 2.2, 3.6]) {
    const g = GAP_PX * k;
    cands.push(
      textRect(x + g, y + 3, tw, LABEL_PX),
      textRect(x - g - tw, y + 3, tw, LABEL_PX),
      textRect(x - tw / 2, y - g, tw, LABEL_PX),
      textRect(x - tw / 2, y + g + LABEL_PX * 0.8, tw, LABEL_PX),
      textRect(x + g, y - g, tw, LABEL_PX),
      textRect(x - g - tw, y - g, tw, LABEL_PX),
      textRect(x + g, y + g + LABEL_PX * 0.8, tw, LABEL_PX),
      textRect(x - g - tw, y + g + LABEL_PX * 0.8, tw, LABEL_PX),
    );
  }
  return cands;
}

/**
 * A label next to a point: right of it (the default), else left, above,
 * below, then the same further away.
 */
export function placeNearPoint(
  ctx: CanvasRenderingContext2D,
  text: string,
  at: Pt,
  maxWidth: number,
  ob: Obstacles,
  lastId?: string,
): PlacedLabel | undefined {
  return placeAtFirstFree(ctx, text, [at], maxWidth, ob, lastId);
}

/**
 * The γ label of a window (task 0054): right next to its arc if there is
 * room, else centred below the window (inside the window it would cross the
 * window's edges or the paths), else further out round the arc.
 */
export function placeGammaLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  at: Pt,
  bottom: Pt | null,
  maxWidth: number,
  ob: Obstacles,
  lastId?: string,
): PlacedLabel | undefined {
  const label = fitLabelText(ctx, text, maxWidth, LABEL_PX, LABEL_WEIGHT);
  const tw = ctx.measureText(label).width;
  const round = nearPointCandidates(at, tw);
  const below = bottom
    ? [1, 2].map((k) =>
        textRect(bottom[0] - tw / 2, bottom[1] + GAP_PX * k + LABEL_PX * 0.8, tw, LABEL_PX),
      )
    : [];
  const chosen = keptCandidate([...round.slice(0, 8), ...below, ...round.slice(8)], ob, lastId);
  return chosen && { text: label, ...chosen };
}

/** {@link placeNearPoint} round each spot in turn: the first clear placement, else the cheapest. */
export function placeAtFirstFree(
  ctx: CanvasRenderingContext2D,
  text: string,
  spots: readonly Pt[],
  maxWidth: number,
  ob: Obstacles,
  lastId?: string,
): PlacedLabel | undefined {
  const label = fitLabelText(ctx, text, maxWidth, LABEL_PX, LABEL_WEIGHT);
  const tw = ctx.measureText(label).width;
  const chosen = keptCandidate(
    spots.flatMap((q) => nearPointCandidates(q, tw)),
    ob,
    lastId,
  );
  return chosen && { text: label, ...chosen };
}

/** A note at the top left of the figure (one or two lines); returns the boxes it takes. */
export function drawNote(
  ctx: CanvasRenderingContext2D,
  text: string,
  w: number,
  col: string,
): Rect[] {
  const lines = fitLabelLines(ctx, text, w - 28, LABEL_PX + 1, 500);
  ctx.fillStyle = col;
  return lines.map((line, i) => {
    const y = 22 + i * (LABEL_PX + 5);
    ctx.fillText(line, 14, y);
    return { x: 14, y: y - LABEL_PX, w: ctx.measureText(line).width, h: LABEL_PX * 1.3 };
  });
}
