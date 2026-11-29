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

export type Label = (
  text: string,
  x: number,
  y: number,
  col: string,
  align: CanvasTextAlign,
  maxW?: number,
) => void;

/**
 * A label function for one frame (text baseline "middle"): fits the text (it
 * is translated, its length varies), keeps it inside the canvas and nudges it
 * up or down when it would overlap a label drawn before.
 */
export function labeller(ctx: CanvasRenderingContext2D, w: number): Label {
  const taken: Rect[] = [];
  return (text, x, y, col, align, maxW = w * 0.4) => {
    const s = fitMonoText(ctx, text, maxW, LABEL_PX, LABEL_WEIGHT);
    const tw = ctx.measureText(s).width;
    const left = align === "center" ? x - tw / 2 : align === "right" ? x - tw : x;
    const clamped = Math.min(Math.max(left, EDGE_PX), w - EDGE_PX - tw);
    const box = (dy: number): Rect => middleTextRect(clamped + tw / 2, y + dy, tw + 6, LABEL_PX);
    const dy = LABEL_NUDGES_PX.find((d) => !taken.some((r) => rectsOverlap(r, box(d)))) ?? 0;
    taken.push(box(dy));
    ctx.fillStyle = col;
    ctx.textAlign = "left";
    ctx.fillText(s, clamped, y + dy);
  };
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
