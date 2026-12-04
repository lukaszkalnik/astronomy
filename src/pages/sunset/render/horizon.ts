/** Figure 2: view of the western horizon – the race of the two setting suns. */

import { SUN_DIAMETER_DEG, type SunsetGeometry } from "../../../lib/astro";
import { FULL_CIRCLE, fitCanvas, fitLabelText, setLabelFont } from "../../../lib/canvas";
import type { Text } from "../i18n";
import type { Scene } from "../scene";
import type { Theme } from "../theme";
import { racePathDir, raceSunDeg } from "../raceGeometry";

/** Width of the view in degrees along the horizon. */
const VIEW_WIDTH_DEG = 6;

/**
 * Draw the race at `raceMin` minutes after both upper limbs touched the
 * horizon. Returns the longest duration of the suns drawn (minutes, 0 if none).
 */
export function drawHorizon(
  canvas: HTMLCanvasElement,
  raceMin: number,
  scene: Scene,
  c: Theme,
  tx: Text,
): number {
  const { ctx, w, h } = fitCanvas(canvas);

  // Sky
  const sk = ctx.createLinearGradient(0, 0, 0, h);
  sk.addColorStop(0, c.duskTop);
  sk.addColorStop(0.62, c.duskMid);
  sk.addColorStop(1, c.duskLow);
  ctx.fillStyle = sk;
  ctx.fillRect(0, 0, w, h);

  const groundY = h * 0.8;
  const degPx = w / VIEW_WIDTH_DEG;
  const cxs = w * 0.3; // start point (upper limb touches the horizon)
  const rSun = (SUN_DIAMETER_DEG / 2) * degPx;

  // Ground and horizon line
  ctx.fillStyle = c.ink;
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.strokeStyle = c.markDim;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, groundY + 0.5);
  ctx.lineTo(w, groundY + 0.5);
  ctx.stroke();

  /** One sun sinking along its path; `side` +1 runs to the right, −1 to the left. */
  function run(g: SunsetGeometry, col: string, side: 1 | -1): number {
    if (g.state !== "ok") return 0;
    const total = g.durationMin;
    // Start: upper limb on the horizon ⇒ centre at altitude +diameter/2
    const startAlt = SUN_DIAMETER_DEG / 2;
    const sun = raceSunDeg(g, raceMin, side);
    const x = cxs + sun.xDeg * degPx;
    const y = groundY - sun.altDeg * degPx;
    const [dx, dy] = racePathDir(g.gammaDeg, side);

    // Path: straight line through the start point at the true angle γ (task 0032)
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    const L = 3.2 * degPx;
    ctx.beginPath();
    const y0 = groundY - startAlt * degPx;
    ctx.moveTo(cxs - dx * L, y0 + dy * L);
    ctx.lineTo(cxs + dx * L, y0 - dy * L);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // Disc with glow, clipped at the horizon
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, groundY);
    ctx.clip();
    const gr = ctx.createRadialGradient(x, y, rSun * 0.2, x, y, rSun * 2.4);
    gr.addColorStop(0, c.alpha(c.sun, 0.42));
    gr.addColorStop(1, c.alpha(c.sun, 0));
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(x, y, rSun * 2.4, 0, FULL_CIRCLE);
    ctx.fill();
    ctx.fillStyle = c.sun;
    ctx.beginPath();
    ctx.arc(x, y, rSun, 0, FULL_CIRCLE);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Finish label
    const done = raceMin >= total;
    setLabelFont(ctx, 12, 500);
    ctx.fillStyle = col;
    ctx.textAlign = "center";
    const text = tx.t("minutes", { value: tx.fmt.decimal(total, 2) });
    const textY = groundY + (side > 0 ? 20 : 36);
    // The check mark of a finished sun is drawn, not typed: Inter has no ✓, and
    // a fallback glyph differs between machines (task 0045).
    const checkW = done ? 13 : 0;
    const textX = x + checkW / 2;
    ctx.fillText(text, textX, textY);
    if (done) {
      const left = textX - ctx.measureText(text).width / 2 - checkW;
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(left, textY - 4);
      ctx.lineTo(left + 3, textY - 1);
      ctx.lineTo(left + 8, textY - 8);
      ctx.stroke();
    }
    ctx.textAlign = "left";
    return total;
  }

  const tEq = run(scene.eq, c.cyan, 1);
  const tSel = scene.showSel ? run(scene.sel, c.rose, -1) : 0;

  // Scale note
  ctx.fillStyle = c.dim;
  const scale = tx.t("horizonScale", {
    fov: tx.fmt.integer(VIEW_WIDTH_DEG),
    disc: tx.fmt.decimal(SUN_DIAMETER_DEG, 3),
  });
  ctx.fillText(fitLabelText(ctx, scale, w - 28, 11), 14, 18);

  return Math.max(tEq, tSel);
}
