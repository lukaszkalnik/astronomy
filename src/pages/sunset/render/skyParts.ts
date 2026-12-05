/**
 * Parts of the "one slope, two paths" figure (task 0049): 3D polylines with
 * near-plane clipping, arrows, the fall-line split and the windows with
 * their traces. Geometry comes from ../slopeGeometry.ts.
 */

import { add, scale, sunVector, type Vec3 } from "../../../lib/astro";
import { FULL_CIRCLE } from "../../../lib/canvas";
import {
  onWindow,
  insideWindow,
  runHourAngleDeg,
  splitMotion,
  traceOnWindow,
  windowAngle,
  windowAt,
  windowPoint,
  WINDOW_ABOVE,
  WINDOW_BELOW,
  WINDOW_HALF_W,
  type Crossing,
} from "../slopeGeometry";
import { frontRuns, project, type Pose } from "../slopeCamera";
import type { Theme } from "../theme";

export type Pt = readonly [number, number];

/** Everything the parts need to draw. */
export interface View {
  ctx: CanvasRenderingContext2D;
  pose: Pose;
  cx: number;
  cy: number;
  c: Theme;
}

/** Screen point of a 3D point, or null behind the eye. */
export function P(v: View, p: Vec3): Pt | null {
  const q = project(v.pose, p);
  return q && [v.cx + q[0], v.cy + q[1]];
}

/** Screen runs of a 3D polyline (parts behind the eye cut off). */
export function screenRuns(v: View, pts: readonly Vec3[]): Pt[][] {
  return frontRuns(v.pose, pts).map((run) =>
    run.map((p) => P(v, p)).filter((q): q is Pt => q !== null),
  );
}

export function tracePath(ctx: CanvasRenderingContext2D, run: readonly Pt[]): void {
  run.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
}

/** Stroke a 3D polyline. */
export function strokeLine(v: View, pts: readonly Vec3[]): Pt[][] {
  const runs = screenRuns(v, pts);
  v.ctx.beginPath();
  for (const run of runs) tracePath(v.ctx, run);
  v.ctx.stroke();
  return runs;
}

/**
 * Fill a closed planar 3D loop. Cut by the near plane, the visible runs
 * joined in order form the visible part of the (convex) disc.
 */
export function fillLoop(v: View, pts: readonly Vec3[]): void {
  const runs = screenRuns(v, pts);
  if (!runs.length) return;
  v.ctx.beginPath();
  tracePath(v.ctx, runs.flat());
  v.ctx.closePath();
  v.ctx.fill();
}

/** Circle of radius `rad` round `centre` in the plane spanned by unit vectors a, b. */
export function circle3(centre: Vec3, a: Vec3, b: Vec3, rad: number, steps = 120): Vec3[] {
  const out: Vec3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * FULL_CIRCLE;
    out.push(add(centre, add(scale(a, rad * Math.cos(t)), scale(b, rad * Math.sin(t)))));
  }
  return out;
}

const HEAD_PX = 6;

/** Arrow from 3D point `a` to `b` with a head at `b` (screen space). */
export function arrow(
  v: View,
  a: Vec3,
  b: Vec3,
  col: string,
  width: number,
  dash: number[] = [],
): void {
  const [run] = screenRuns(v, [a, b]);
  if (!run || run.length < 2) return;
  const p = run[0];
  const q = run[run.length - 1];
  if (!p || !q) return;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const { ctx } = v;
  ctx.strokeStyle = col;
  ctx.fillStyle = col;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(p[0], p[1]);
  ctx.lineTo(q[0], q[1]);
  ctx.stroke();
  ctx.setLineDash([]);
  if (len < 3) return;
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const h = Math.min(HEAD_PX + width, len * 0.6);
  ctx.beginPath();
  ctx.moveTo(q[0], q[1]);
  ctx.lineTo(q[0] - ux * h - uy * h * 0.5, q[1] - uy * h + ux * h * 0.5);
  ctx.lineTo(q[0] - ux * h + uy * h * 0.5, q[1] - uy * h - ux * h * 0.5);
  ctx.closePath();
  ctx.fill();
}

/** Length of the motion arrow at a crossing, sphere radii. */
const ARROW_LEN = 0.36;

/**
 * Fall-line arrows at a crossing: the Sun's motion (path colour) arriving at
 * the crossing point, split into "down the slope" (accent, solid) and
 * "sideways, level" (dashed); at the equinox the sideways part is zero.
 */
export function drawFallArrows(
  v: View,
  lat: number,
  cr: Crossing,
  col: string,
  alpha: number,
): Vec3[] {
  const { ctx, c } = v;
  const split = splitMotion(lat, cr.tPath);
  const start = add(cr.p0, scale(cr.tPath, -ARROW_LEN));
  const knee = add(start, scale(split.down, ARROW_LEN));
  ctx.globalAlpha = alpha;
  arrow(v, start, knee, c.mark, 3);
  if (Math.hypot(...split.side) * ARROW_LEN > 0.01) {
    arrow(v, knee, cr.p0, c.light, 1.6, [4, 3]);
  }
  arrow(v, start, cr.p0, col, 1.6);
  ctx.globalAlpha = 1;
  return [start, knee, cr.p0];
}

/** A Sun on its path: glowing disc, ringed in the path colour. */
export function drawSun(v: View, s: Vec3, col: string): Pt | null {
  const p = P(v, s);
  if (!p) return null;
  const { ctx, c } = v;
  const up = s[2] >= 0;
  ctx.globalAlpha = up ? 1 : 0.35;
  if (up) {
    const gr = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], 13);
    gr.addColorStop(0, c.alpha(c.sun, 0.55));
    gr.addColorStop(1, c.alpha(c.sun, 0));
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(p[0], p[1], 13, 0, FULL_CIRCLE);
    ctx.fill();
  }
  ctx.fillStyle = up ? c.sun : col;
  ctx.beginPath();
  ctx.arc(p[0], p[1], 4.4, 0, FULL_CIRCLE);
  ctx.fill();
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.globalAlpha = 1;
  return p;
}

/** Radius of the γ arc on a window, sphere radii. */
const GAMMA_ARC = 0.085;

export interface WindowMarks {
  /** Screen outline of the window (for label placement). */
  outline: Pt[];
  /** Screen points of the trace. */
  trace: Pt[];
  /** Screen runs of the window's horizon line and the sight line (labels avoid them, task 0052). */
  marks: Pt[][];
  /** Where the γ label should go (end of the arc's middle), if the arc shows. */
  gammaAt: Pt | null;
  /** Middle of the window's lower edge: the γ label's spot below the window (task 0054). */
  bottomAt: Pt | null;
  /** γ read off the window (degrees). */
  gammaDeg: number;
}

/**
 * Window at the crossing's azimuth with the horizon line, the sight line from
 * the observer to the Sun, the trace it leaves and, once the Sun reaches
 * the horizon, the angle γ.
 */
export function drawWindow(
  v: View,
  lat: number,
  decl: number,
  cr: Crossing,
  col: string,
  alpha: number,
  trace: number,
): WindowMarks {
  const { ctx, c } = v;
  const win = windowAt(cr.azDeg);
  const W = (x: number, y: number): Vec3 => windowPoint(win, x, y);
  const corners = [
    W(-WINDOW_HALF_W, -WINDOW_BELOW),
    W(WINDOW_HALF_W, -WINDOW_BELOW),
    W(WINDOW_HALF_W, WINDOW_ABOVE),
    W(-WINDOW_HALF_W, WINDOW_ABOVE),
    W(-WINDOW_HALF_W, -WINDOW_BELOW),
  ];
  ctx.globalAlpha = alpha;
  ctx.fillStyle = c.alpha(c.light, 0.07);
  fillLoop(v, corners);
  ctx.strokeStyle = c.alpha(c.light, 0.55);
  ctx.lineWidth = 1;
  const outline = strokeLine(v, corners).flat();
  ctx.strokeStyle = c.markDim;
  const marks = strokeLine(v, [W(-WINDOW_HALF_W, 0), W(WINDOW_HALF_W, 0)]);

  // Trace on the window
  const pts = traceOnWindow(lat, decl, cr, win, trace).map(([x, y]) => W(x, y));
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.4;
  const traceRuns = pts.length > 1 ? strokeLine(v, pts) : [];

  // Sight line: eye → window → Sun
  const sun = sunVector(lat, decl, runHourAngleDeg(cr, trace));
  ctx.strokeStyle = c.alpha(c.light, 0.7);
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 3]);
  marks.push(...strokeLine(v, [[0, 0, 0], sun]));
  ctx.setLineDash([]);
  const hit = onWindow(win, sun);
  if (hit && insideWindow(hit)) {
    const q = P(v, W(hit[0], hit[1]));
    if (q) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(q[0], q[1], 3, 0, FULL_CIRCLE);
      ctx.fill();
    }
  }

  // γ arc once the trace has reached the horizon
  const ang = windowAngle(cr, win);
  let gammaAt: Pt | null = null;
  const arcAlpha = Math.max(0, Math.min(1, (trace - 0.85) / 0.15));
  if (arcAlpha > 0) {
    const side = ang.from[0] >= 0 ? 1 : -1;
    const a0 = side > 0 ? 0 : Math.PI;
    const a1 = Math.atan2(ang.from[1], ang.from[0]);
    const arcPts: Vec3[] = [];
    for (let i = 0; i <= 16; i++) {
      const a = a0 + ((a1 - a0) * i) / 16;
      arcPts.push(W(GAMMA_ARC * Math.cos(a), GAMMA_ARC * Math.sin(a)));
    }
    ctx.globalAlpha = alpha * arcAlpha;
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.4;
    strokeLine(v, arcPts);
    const am = (a0 + a1) / 2;
    gammaAt = P(v, W(GAMMA_ARC * 1.3 * Math.cos(am), GAMMA_ARC * 1.3 * Math.sin(am)));
  }
  ctx.globalAlpha = 1;
  const bottomAt = P(v, W(0, -WINDOW_BELOW));
  return { outline, trace: traceRuns.flat(), marks, gammaAt, bottomAt, gammaDeg: ang.deg };
}
