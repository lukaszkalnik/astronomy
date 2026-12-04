/** Figure 3: the Earth's orbit around the Sun; the Earth can be dragged along it. */

import { OBLIQUITY_J2000_DEG, RAD_PER_DEG } from "../../../lib/astro";
import { FULL_CIRCLE, fitCanvas, fitLabelText } from "../../../lib/canvas";
import type { Text } from "../i18n";
import { approxDateForEclLon, ORBIT_FLATTEN, orbitAngleRad } from "../orbitGeometry";
import type { Scene } from "../scene";
import type { SunsetState } from "../state";
import type { Theme } from "../theme";

/** Equinoxes and solstices, marked on the orbit. */
const CARDINAL_ECL_LON_DEG = [0, 90, 180, 270] as const;

export function drawOrbit(
  canvas: HTMLCanvasElement,
  st: SunsetState,
  scene: Scene,
  c: Theme,
  tx: Text,
): void {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;
  const rx = Math.min(w * 0.36, 86);
  const ry = rx * ORBIT_FLATTEN;

  // Orbit ellipse
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, FULL_CIRCLE);
  ctx.stroke();

  // Sun
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 16);
  g.addColorStop(0, c.alpha(c.sun, 0.55));
  g.addColorStop(1, c.alpha(c.sun, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, 16, 0, FULL_CIRCLE);
  ctx.fill();
  ctx.fillStyle = c.sun;
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, FULL_CIRCLE);
  ctx.fill();

  // Marks of the four cardinal points
  for (const lam of CARDINAL_ECL_LON_DEG) {
    const psi = orbitAngleRad(lam);
    const x = cx + Math.cos(psi) * rx;
    const y = cy + Math.sin(psi) * ry;
    ctx.fillStyle = c.line;
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, FULL_CIRCLE);
    ctx.fill();
  }

  // Earth
  const psi = orbitAngleRad(st.eclLonDeg);
  const ex = cx + Math.cos(psi) * rx;
  const ey = cy + Math.sin(psi) * ry;
  ctx.fillStyle = c.earth;
  ctx.beginPath();
  ctx.arc(ex, ey, 7, 0, FULL_CIRCLE);
  ctx.fill();
  ctx.strokeStyle = c.light;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Axis, fixed in space: tilted by ε towards the right of the figure
  const tilt = OBLIQUITY_J2000_DEG * RAD_PER_DEG;
  const aL = 15;
  const ax = Math.sin(tilt) * aL;
  const ay = -Math.cos(tilt) * aL;
  ctx.strokeStyle = c.mark;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(ex - ax, ey - ay);
  ctx.lineTo(ex + ax, ey + ay);
  ctx.stroke();
  ctx.fillStyle = c.mark;
  ctx.beginPath();
  ctx.arc(ex + ax, ey + ay, 1.8, 0, FULL_CIRCLE);
  ctx.fill();

  // Labels
  const date = tx.fmt.dayMonthShort(approxDateForEclLon(st.eclLonDeg).getTime());
  const lambda = `λ = ${tx.fmt.integer(Math.round(st.eclLonDeg))}°   ≈ ${date}`;
  ctx.fillStyle = c.mark;
  ctx.fillText(fitLabelText(ctx, lambda, w - 24, 11.5, 500), 12, h - 24);
  ctx.fillStyle = c.dim;
  const decl = tx.t("orbitDeclination", { deg: tx.fmt.decimal(scene.declDeg, 1) });
  ctx.fillText(fitLabelText(ctx, decl, w - 24, 11.5, 400), 12, h - 9);
}
