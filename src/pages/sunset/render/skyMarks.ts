/** Marks on the sky figure's paths: setting points with their angle, and the moving suns. */

import {
  dot,
  normalize,
  sunPathTangent,
  sunVector,
  type SunsetGeometry,
  type Vec3,
} from "../../../lib/astro";
import { FULL_CIRCLE } from "../../../lib/canvas";
import type { Theme } from "../theme";

type Pt = readonly [number, number];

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
  if (g.state !== "ok") return;
  const { ctx, P, phi } = m;
  const H0 = g.hourAngleSetDeg;
  const p0 = sunVector(phi, dd, H0);
  const t = sunPathTangent(phi, dd, H0);
  // Horizon tangent in the same direction of travel
  let hgt = normalize([-p0[1], p0[0], 0]);
  if (dot(hgt, t) < 0) hgt = [-hgt[0], -hgt[1], 0];
  // Arc from the horizon to the path
  const rr = 0.2;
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
  const sp = P(p0);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(sp[0], sp[1], 2.6, 0, FULL_CIRCLE);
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
