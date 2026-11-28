/**
 * Placement of the text labels in the sky figure (task 0024): each label takes
 * the first of its candidate spots that is clear of the other labels, the
 * close-up box and the drawn paths.
 */

import { fitMonoText, setMonoFont } from "../../../lib/canvas";
import {
  bestCandidate,
  textRect,
  type Obstacles,
  type Pt,
  type Rect,
} from "../../../lib/labelLayout";

export const LABEL_PX = 9.5;
const LABEL_WEIGHT = 500;
/** Gap between a point and the label next to it. */
const GAP_PX = 7;

export interface PlacedLabel {
  text: string;
  rect: Rect;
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
 * Label of the celestial axis: right of its upper end (the default), else
 * left, above or below it, else the same round the lower end.
 */
export function placeAxisLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  ends: readonly Pt[],
  maxWidth: number,
  ob: Obstacles,
): PlacedLabel | undefined {
  const label = fitMonoText(ctx, text, maxWidth, LABEL_PX, LABEL_WEIGHT);
  const tw = ctx.measureText(label).width;
  const cands: Rect[] = [];
  for (const [x, y] of ends) {
    cands.push(
      textRect(x + GAP_PX, y + 3, tw, LABEL_PX),
      textRect(x - GAP_PX - tw, y + 3, tw, LABEL_PX),
      textRect(x - tw / 2, y - GAP_PX - 1, tw, LABEL_PX),
      textRect(x - tw / 2, y + GAP_PX + LABEL_PX * 0.8, tw, LABEL_PX),
    );
  }
  const rect = bestCandidate(cands, ob);
  return rect && { text: label, rect };
}

/**
 * Name a daily path (task 0023): centred above its top-most point on screen
 * (the default), else above or below any other point of the path.
 */
export function placePathLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  path: readonly Pt[],
  w: number,
  ob: Obstacles,
): PlacedLabel | undefined {
  if (!path.length) return undefined;
  setMonoFont(ctx, LABEL_PX, LABEL_WEIGHT);
  const label = fitMonoText(ctx, text, w - 8, LABEL_PX, LABEL_WEIGHT);
  const tw = ctx.measureText(label).width;
  const left = (x: number): number => Math.min(Math.max(x - tw / 2, 4), w - tw - 4);
  const byHeight = [...path].sort((a, b) => a[1] - b[1]);
  // Above the path first (8 px, then 18 px clear), then below it.
  const cands: Rect[] = [-8, -18, 8 + LABEL_PX * 0.8].flatMap((dy) =>
    byHeight.map(([x, y]) => textRect(left(x), y + dy, tw, LABEL_PX)),
  );
  const rect = bestCandidate(cands, ob);
  return rect && { text: label, rect };
}

/**
 * Horizon label, centred on the first of `spots` (in order of preference)
 * that is clear of the paths and the other labels.
 */
export function placeHorizonLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  spots: readonly Pt[],
  w: number,
  ob: Obstacles,
): PlacedLabel | undefined {
  const label = fitMonoText(ctx, text, w / 2, LABEL_PX, LABEL_WEIGHT);
  const tw = ctx.measureText(label).width;
  const rect = bestCandidate(
    spots.map(([x, y]) => textRect(x - tw / 2, y, tw, LABEL_PX)),
    ob,
  );
  return rect && { text: label, rect };
}
