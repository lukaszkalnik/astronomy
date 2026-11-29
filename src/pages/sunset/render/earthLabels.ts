/** Drawing helpers of the Earth view (task 0031): labels, lines, arrow heads. */

import { fitMonoText } from "../../../lib/canvas";
import { rectsOverlap, type Pt, type Rect } from "../../../lib/labelLayout";
import { middleTextRect } from "./skyLabels";

const LABEL_PX = 9.5;
const LABEL_WEIGHT = 500;
/** Labels keep this distance from the canvas edge. */
const EDGE_PX = 6;
/** Vertical nudges tried when a label would overlap one drawn before. */
const LABEL_NUDGES_PX = [0, -12, 12, -24, 24] as const;

/**
 * Draws a label at the first of the candidate anchor points (each also tried
 * nudged up and down) where it overlaps no label or reserved area; if none is
 * clear, at the first anchor. Text baseline "middle".
 */
export type Label = (
  text: string,
  at: Pt | readonly Pt[],
  col: string,
  align: CanvasTextAlign,
  maxW?: number,
) => void;

/**
 * A label function for one frame: fits the text (it is translated, its length
 * varies), keeps it inside the canvas and clear of labels drawn before and of
 * reserved areas.
 */
export function labeller(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): { label: Label; reserve: (r: Rect) => void } {
  const taken: Rect[] = [];
  const reserve = (r: Rect): void => {
    taken.push(r);
  };
  const label: Label = (text, at, col, align, maxW = w * 0.4) => {
    const s = fitMonoText(ctx, text, maxW, LABEL_PX, LABEL_WEIGHT);
    const tw = ctx.measureText(s).width;
    const anchors: readonly Pt[] = isPt(at) ? [at] : at;
    const spots = anchors.map(([x, y]) => {
      const left = align === "center" ? x - tw / 2 : align === "right" ? x - tw : x;
      const lx = Math.min(Math.max(left, EDGE_PX), w - EDGE_PX - tw);
      const ly = Math.min(Math.max(y, EDGE_PX + LABEL_PX / 2), h - EDGE_PX - LABEL_PX / 2);
      return [lx, ly] as const;
    });
    const box = (lx: number, ly: number): Rect => middleTextRect(lx + tw / 2, ly, tw + 6, LABEL_PX);
    const clear = (r: Rect): boolean =>
      r.y >= 0 && r.y + r.h <= h && !taken.some((t) => rectsOverlap(t, r));
    let pick: readonly [number, number] | undefined;
    for (const [lx, ly] of spots) {
      const d = LABEL_NUDGES_PX.find((n) => clear(box(lx, ly + n)));
      if (d !== undefined) {
        pick = [lx, ly + d];
        break;
      }
    }
    pick ??= spots[0];
    if (!pick) return;
    taken.push(box(pick[0], pick[1]));
    ctx.fillStyle = col;
    ctx.textAlign = "left";
    ctx.fillText(s, pick[0], pick[1]);
  };
  return { label, reserve };
}

function isPt(at: Pt | readonly Pt[]): at is Pt {
  return typeof at[0] === "number";
}

export function segment(ctx: CanvasRenderingContext2D, a: Pt, b: Pt): void {
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.stroke();
}

export function arrowHead(ctx: CanvasRenderingContext2D, from: Pt, to: Pt): void {
  const ang = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const s = 6;
  ctx.beginPath();
  ctx.moveTo(to[0], to[1]);
  ctx.lineTo(to[0] - s * Math.cos(ang - 0.4), to[1] - s * Math.sin(ang - 0.4));
  ctx.lineTo(to[0] - s * Math.cos(ang + 0.4), to[1] - s * Math.sin(ang + 0.4));
  ctx.closePath();
  ctx.fill();
}
