/** Marks on the sky figure's paths: setting points with their angle, and the moving suns. */

import { dot, normalize, sunVector, type SunsetGeometry, type Vec3 } from "../../../lib/astro";
import { FULL_CIRCLE, setMonoFont } from "../../../lib/canvas";
import type { Rect } from "../../../lib/labelLayout";
import type { Text } from "../i18n";
import { EARTH_CENTRE, EARTH_RADIUS, smoothstep } from "../zoomGeometry";
import type { Camera } from "./skyGeometry";
import { middleTextRect } from "./skyLabels";
import { setPoint } from "../faceGeometry";
import type { Theme } from "../theme";

type Pt = readonly [number, number];

/** Radius of the angle arc at the setting point, in sphere radii. */
export const ARC_RADIUS = 0.2;

/** What the marks need from the sky figure. */
export interface Marks {
  ctx: CanvasRenderingContext2D;
  P: (v: Vec3) => Pt;
  /** Observer latitude φ, degrees. */
  phi: number;
  c: Theme;
}

/** Mark the setting point and the (projected) angle between path and horizon. */
export function angleArc(m: Marks, dd: number, g: SunsetGeometry, col: string): void {
  const sp = setPoint(m.phi, dd, g);
  if (!sp) return;
  const { ctx, P } = m;
  const { p0, tPath: t, tHorizon: hgt } = sp;
  // Arc from the horizon to the path
  const rr = ARC_RADIUS;
  const steps = 18;
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.2;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const v = normalize([
      hgt[0] + (t[0] - hgt[0]) * f,
      hgt[1] + (t[1] - hgt[1]) * f,
      hgt[2] + (t[2] - hgt[2]) * f,
    ]);
    const q = P([p0[0] + v[0] * rr, p0[1] + v[1] * rr, p0[2] + v[2] * rr]);
    if (i) ctx.lineTo(q[0], q[1]);
    else ctx.moveTo(q[0], q[1]);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
  const dotPt = P(p0);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(dotPt[0], dotPt[1], 2.6, 0, FULL_CIRCLE);
  ctx.fill();
}

/** One of the two moving suns at hour angle `hourAngleDeg`; faded while below the horizon. */
export function sunDot(m: Marks, dd: number, hourAngleDeg: number, col: string): void {
  const { ctx, P, phi, c } = m;
  const v = sunVector(phi, dd, hourAngleDeg);
  const p = P(v);
  const up = v[2] >= 0;
  ctx.globalAlpha = up ? 1 : 0.28;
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
  ctx.arc(p[0], p[1], 4.2, 0, FULL_CIRCLE);
  ctx.fill();
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

const COMPASS_PX = 10.5;
/** Face view (task 0032): letters move up off the horizon line, those behind you fade. */
const COMPASS_LIFT_PX = 12;
const COMPASS_BEHIND_FADE = 0.9;

/**
 * Cardinal directions on the horizon; West (where the Sun sets) is
 * highlighted. `face` is the face-view blend (task 0032), `alpha` the zoom
 * layer opacity. The boxes of the letters that stay visible go into `taken`.
 */
export function drawCompass(
  m: Pick<Marks, "ctx" | "P" | "c">,
  cam: Camera,
  face: number,
  alpha: number,
  tx: Text,
  taken: Rect[],
): void {
  const { ctx, P, c } = m;
  const dirs: ["compassN" | "compassE" | "compassS" | "compassW", Vec3][] = [
    ["compassN", [0, 1.1, 0]],
    ["compassE", [1.1, 0, 0]],
    ["compassS", [0, -1.1, 0]],
    ["compassW", [-1.1, 0, 0]],
  ];
  setMonoFont(ctx, COMPASS_PX, 500);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const [key, q] of dirs) {
    const [x, y] = P(q);
    const py = y - face * COMPASS_LIFT_PX;
    const behind = 1 - face * COMPASS_BEHIND_FADE * smoothstep(0.2, 0.6, -dot(q, cam.f));
    const text = tx.t(key);
    if (behind > 0.5) taken.push(middleTextRect(x, py, ctx.measureText(text).width, COMPASS_PX));
    ctx.fillStyle = key === "compassW" ? c.brass : c.dim;
    ctx.globalAlpha = alpha * behind;
    ctx.fillText(text, x, py);
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

/** Clip further drawing to outside the globe's disc (the sky behind the Earth, task 0033). */
export function clipOutsideGlobe(
  ctx: CanvasRenderingContext2D,
  P: (v: Vec3) => Pt,
  K: number,
  w: number,
  h: number,
): void {
  const ec = P(EARTH_CENTRE);
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.arc(ec[0], ec[1], K * EARTH_RADIUS, 0, FULL_CIRCLE);
  ctx.clip("evenodd");
}
