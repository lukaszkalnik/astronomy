/**
 * Inset in the sky figure ("Winkellupe"): the angle γ between path and horizon
 * in true shape, independent of the camera projection.
 */

import { RAD_PER_DEG, type SunsetGeometry } from "../../../lib/astro";
import { fitMonoLines, setMonoFont } from "../../../lib/canvas";
import {
  bestCandidate,
  samplePolyline,
  textRect,
  type Pt,
  type Rect,
} from "../../../lib/labelLayout";
import type { Text } from "../i18n";
import type { Scene } from "../scene";
import type { Theme } from "../theme";

/** Box width at full size and as a fraction of the figure width. */
const BOX_W_PX = 178;
const BOX_W_FRAC = 0.44;
const MARGIN_PX = 14;
const TITLE_PX = 9;
const TITLE_MIN_PX = 7.5;
const TITLE_LINE_PX = 11;
/** Baseline of the first title line below the box top. */
const TITLE_TOP_PX = 16;
/** Arc radii of the equinox and the selected-day angle at full box size. */
const ARC_EQ_PX = 34;
const ARC_SEL_PX = 54;
/** Space above the outer arc (for its value) and below the horizon line. */
const ROOM_ABOVE_ARC_PX = 20;
const BELOW_HORIZON_PX = 18;
const VALUE_PX = 10.5;
const SAMPLE_STEP_PX = 2;

export interface InsetLayout {
  box: Rect;
  title: string[];
  /** Font of the title lines (set by fitting them into the box). */
  titleFont: string;
  /** Top of the drawing area below the title. */
  plotTop: number;
}

/** Size and title of the close-up; the sky figure keeps its labels clear of it. */
export function angleInsetLayout(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tx: Text,
): InsetLayout {
  const bw = Math.min(BOX_W_PX, w * BOX_W_FRAC);
  const k = bw / BOX_W_PX;
  const title = fitMonoLines(ctx, tx.t("insetTitle"), bw - 18, TITLE_PX, 500, TITLE_MIN_PX);
  const titleFont = ctx.font;
  const header = TITLE_TOP_PX + (title.length - 1) * TITLE_LINE_PX + 5;
  const bh = header + ARC_SEL_PX * k + ROOM_ABOVE_ARC_PX + BELOW_HORIZON_PX;
  const box = { x: w - bw - MARGIN_PX, y: h - bh - MARGIN_PX, w: bw, h: bh };
  return { box, title, titleFont, plotTop: box.y + header };
}

export function drawAngleInset(
  ctx: CanvasRenderingContext2D,
  layout: InsetLayout,
  scene: Scene,
  c: Theme,
  tx: Text,
): void {
  const { box, plotTop } = layout;
  const { x: bx, y: by, w: bw, h: bh } = box;
  const k = bw / BOX_W_PX;
  ctx.fillStyle = c.alpha(c.ink, 0.92);
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.rect(bx, by, bw, bh);
  ctx.fill();
  ctx.stroke();

  ctx.font = layout.titleFont;
  ctx.fillStyle = c.brass;
  layout.title.forEach((line, i) => {
    ctx.fillText(line, bx + 12, by + TITLE_TOP_PX + i * TITLE_LINE_PX);
  });

  const vx = bx + 18;
  const vy = by + bh - BELOW_HORIZON_PX;
  /** Room for the rays: to the right edge and up to the title. */
  const maxX = bw - 42;
  const maxY = vy - plotTop - 4;
  const hl: Pt = [vx - 8, vy];
  const hr: Pt = [vx + maxX, vy];
  ctx.strokeStyle = c.brassDim;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(hl[0], hl[1]);
  ctx.lineTo(hr[0], hr[1]);
  ctx.stroke();

  interface Ray {
    a: number;
    rad: number;
    len: number;
    col: string;
    text: string;
  }
  const rays: Ray[] = [];
  const addRay = (g: SunsetGeometry, col: string, rad: number): void => {
    if (g.state !== "ok") return;
    const a = g.gammaDeg * RAD_PER_DEG;
    // Ray length: up to the box edge or the title, whichever comes first.
    const len = Math.min(maxX / Math.max(Math.cos(a), 1e-6), maxY / Math.max(Math.sin(a), 1e-6));
    rays.push({ a, rad, len, col, text: `${tx.fmt.decimal(g.gammaDeg, 1)}°` });
  };
  addRay(scene.eq, c.cyan, ARC_EQ_PX * k);
  if (scene.showSel) addRay(scene.sel, c.rose, ARC_SEL_PX * k);

  const at = (a: number, r: number): Pt => [vx + Math.cos(a) * r, vy - Math.sin(a) * r];
  const arcPts = (ray: Ray): Pt[] =>
    Array.from({ length: 13 }, (_, i) => at((ray.a * i) / 12, ray.rad));

  for (const ray of rays) {
    const end = at(ray.a, ray.len);
    ctx.strokeStyle = ray.col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(vx, vy);
    ctx.lineTo(end[0], end[1]);
    ctx.stroke();
    ctx.lineWidth = 1;
    const alpha = ctx.globalAlpha; // < 1 while the figure zooms (task 0031)
    ctx.globalAlpha = alpha * 0.75;
    ctx.beginPath();
    ctx.arc(vx, vy, ray.rad, -ray.a, 0);
    ctx.stroke();
    ctx.globalAlpha = alpha;
  }

  // Values: next to their arc, clear of every line and of each other (task 0024).
  const lines = samplePolyline([hl, hr], SAMPLE_STEP_PX);
  for (const ray of rays) {
    lines.push(...samplePolyline([[vx, vy], at(ray.a, ray.len)], SAMPLE_STEP_PX));
    lines.push(...samplePolyline(arcPts(ray), SAMPLE_STEP_PX));
  }
  const bounds = { x: bx + 3, y: plotTop, w: bw - 6, h: by + bh - 3 - plotTop };
  const placed: Rect[] = [];
  setMonoFont(ctx, VALUE_PX, 500);
  for (const ray of rays) {
    const tw = ctx.measureText(ray.text).width;
    const cands: Rect[] = [];
    // Preferred: on the bisector of the angle, just outside its arc …
    for (let r = ray.rad + 7; r <= ray.rad + 80; r += 3) {
      const [x, y] = at(ray.a / 2, r);
      cands.push(textRect(x, y + 3, tw, VALUE_PX));
    }
    // … else above the ray (small angles leave no room below it).
    for (let r = ray.rad * 0.6; r <= ray.len; r += 4) {
      const [x, y] = at(ray.a, r);
      cands.push(textRect(x + 3, y - 4, tw, VALUE_PX));
    }
    const best = bestCandidate(cands, { rects: placed, lines, bounds });
    if (!best) continue;
    placed.push(best);
    ctx.fillStyle = ray.col;
    ctx.fillText(ray.text, best.x, best.y + VALUE_PX * 0.8);
  }
}
