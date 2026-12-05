/**
 * Figure 1 (task 0049): "one slope, two paths". The celestial sphere with
 * the horizon, the equinox path and the selected day's path; one control
 * moves the camera from a side view along the east–west line, in to the
 * observer, to a view over the observer's shoulder with a window at each
 * sunset azimuth on which the sight line to the Sun leaves a trace.
 */

import { RAD_PER_DEG, scale, sunVector, type Vec3 } from "../../../lib/astro";
import { FULL_CIRCLE, fitCanvas, setLabelFont } from "../../../lib/canvas";
import { samplePolyline, type Obstacles, type Rect } from "../../../lib/labelLayout";
import type { Text } from "../i18n";
import type { Scene } from "../scene";
import {
  azimuthDir,
  crossingOf,
  dailyCircle,
  splitByHorizon,
  fallLine,
  runHourAngleDeg,
  slopeDeg,
  smoothstep,
  type Crossing,
} from "../slopeGeometry";
import {
  eyeDistance,
  lookAzDeg,
  poseAt,
  silhouette,
  spreadDeg,
  stageWeights,
} from "../slopeCamera";
import type { SunsetState } from "../state";
import type { Theme } from "../theme";
import {
  circle3,
  drawFallArrows,
  drawSun,
  drawWindow,
  fillLoop,
  P,
  screenRuns,
  strokeLine,
  type Pt,
  type View,
} from "./skyParts";
import { drawCompass } from "./skyCompass";
import {
  baseline,
  placeHorizonLabel,
  drawNote,
  placeAtFirstFree,
  placeGammaLabel,
  placeNearPoint,
  placePathLabel,
  type Anchor,
  type PlacedLabel,
} from "./skyLabels";

const CAPTION_PX = 11;
const LABEL_SAMPLE_PX = 2;
/** Step of the hour angle when sampling a daily path, degrees. */
const PATH_STEP_DEG = 1.5;
/** Hour angle of the Sun on the selected path when it does not set (polar day / night). */
const POLAR_SUN_HOUR_DEG = 60;
/** Radius of the side view's tilt arc, sphere radii. */
const TILT_ARC = 0.32;
/**
 * Horizon label spots: azimuth away from the view's back direction and
 * distance from the centre; 10° apart, so a kept label can slide to the next
 * one instead of jumping (task 0052).
 */
const HORIZON_LABEL_SPOTS: readonly (readonly [number, number])[] = [0.75, 0.5, 0.3].flatMap((rr) =>
  [70, 80, 90, 100, 110, 120, 130, 60, 140].map((dAz) => [dAz, rr] as const),
);

interface Path {
  declDeg: number;
  col: string;
  crossing: Crossing | undefined;
}

/** Widest width : height the end view is fitted to (task 0053). */
const MAX_FIT_ASPECT = 1.9;

export function drawSky(
  canvas: HTMLCanvasElement,
  st: SunsetState,
  scene: Scene,
  c: Theme,
  tx: Text,
  kept: Map<string, string> = new Map(),
): void {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.fillStyle = c.ink2;
  ctx.fillRect(0, 0, w, h);
  const { latDeg: phi, declDeg: d } = scene;
  const sw = stageWeights(st.view);

  const paths: Path[] = [{ declDeg: 0, col: c.cyan, crossing: crossingOf(phi, 0, scene.eq) }];
  if (scene.showSel || scene.sel.state !== "ok") {
    paths.push({ declDeg: d, col: c.rose, crossing: crossingOf(phi, d, scene.sel) });
  }
  const crossings = paths.flatMap((p) => (p.crossing ? [p.crossing] : []));
  const azs = crossings.map((x) => x.azDeg);
  const lookAz = lookAzDeg(azs);
  // The end view fits its windows into at most ~1.9 heights across, so a
  // wide figure (full page width, task 0053) does not cut them off at the top.
  const fitHalfWidth = Math.min(w / 2, h * MAX_FIT_ASPECT * 0.5);
  const pose = poseAt(sw.fly, lookAz, spreadDeg(azs), Math.min(w, h) * 0.38, fitHalfWidth);
  const v: View = { ctx, pose, cx: w / 2, cy: h * (0.52 + 0.06 * sw.fly), c };
  const lines: Pt[][] = [];
  const keep = (runs: Pt[][]): void => void lines.push(...runs);
  // Faint lines (sight lines, the windows' horizon): crossing them is allowed but avoided.
  const faint: Pt[][] = [];

  // Outline of the sphere while the eye is outside it
  const ring = silhouette(pose);
  if (ring) {
    const dist = eyeDistance(pose);
    ctx.strokeStyle = c.alpha(c.light, 0.3 * (dist === Infinity ? 1 : smoothstep(1.05, 2, dist)));
    ctx.lineWidth = 1;
    strokeLine(v, ring);
  }

  // Ground: the horizon disc
  const horizon = circle3([0, 0, 0], [1, 0, 0], [0, 1, 0], 1, 180);
  ctx.fillStyle = c.alpha(c.ink, 0.8);
  fillLoop(v, horizon);
  ctx.strokeStyle = c.markDim;
  ctx.lineWidth = 1.2;
  keep(strokeLine(v, horizon));

  // Planes of the daily circles: faint discs with the fall line (seen at a slant)
  const pole: Vec3 = [0, Math.cos(phi * RAD_PER_DEG), Math.sin(phi * RAD_PER_DEG)];
  const fl = fallLine(phi);
  if (sw.discs > 0) {
    for (const p of paths) {
      const r = Math.cos(p.declDeg * RAD_PER_DEG);
      ctx.fillStyle = c.alpha(p.col, 0.1 * sw.discs);
      fillLoop(v, circle3(scale(pole, Math.sin(p.declDeg * RAD_PER_DEG)), [1, 0, 0], fl, r));
    }
    ctx.globalAlpha = sw.discs;
    ctx.strokeStyle = c.mark;
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 4]);
    strokeLine(v, [scale(fl, -1), fl]);
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  // Celestial axis
  ctx.strokeStyle = c.alpha(c.markDim, 1 - 0.7 * sw.windows);
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1;
  const axisRuns = strokeLine(v, [scale(pole, -1.25), scale(pole, 1.25)]);
  ctx.setLineDash([]);
  // Faint in the observer view: labels may cross it there (e.g. γ below a window, task 0054).
  if (sw.windows > 0.5) faint.push(...axisRuns);
  else keep(axisRuns);

  // Daily paths: dashed and faint below the horizon
  // Points of the upper paths for their labels, named by their 3D sample.
  const pathAnchors: Anchor[][] = [];
  for (const p of paths) {
    const { above, below } = splitByHorizon(dailyCircle(phi, p.declDeg, PATH_STEP_DEG));
    ctx.strokeStyle = p.col;
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 4]);
    for (const r of below) strokeLine(v, r);
    ctx.setLineDash([]);
    // Fainter in the observer view, so the traces on the windows stand out.
    ctx.globalAlpha = 1 - 0.55 * sw.windows;
    ctx.lineWidth = 2;
    const ups = above.flatMap((r) => strokeLine(v, r));
    ctx.globalAlpha = 1;
    keep(ups);
    pathAnchors.push(
      above.flat().flatMap((q, i): Anchor[] => {
        const at = P(v, q);
        return at ? [{ at, id: String(i) }] : [];
      }),
    );
  }

  // Side view: the common slope 90° − φ, measured from the southern horizon
  let tiltAt: Pt[] = [];
  if (sw.side > 0) {
    const top: Vec3 = scale(fl, -1);
    const arcPts: Vec3[] = [];
    const a1 = Math.atan2(top[2], -top[1]);
    for (let i = 0; i <= 20; i++) {
      const a = (a1 * i) / 20;
      arcPts.push([0, -TILT_ARC * Math.cos(a), TILT_ARC * Math.sin(a)]);
    }
    ctx.globalAlpha = sw.side;
    ctx.strokeStyle = c.mark;
    ctx.lineWidth = 1.4;
    keep(strokeLine(v, arcPts));
    ctx.globalAlpha = 1;
    // Next to the arc, else below the horizon on the south side (clear of the paths),
    // else high in the southern sky.
    tiltAt = [
      [0, -TILT_ARC * 1.25 * Math.cos(a1 / 2), TILT_ARC * 1.25 * Math.sin(a1 / 2)] as Vec3,
      [0, -0.45, -0.12] as Vec3,
      [0, -0.6, -0.25] as Vec3,
      // High in the southern sky, left of a steep axis (polar night, task 0052).
      [0, -0.7, 0.5] as Vec3,
      [0, -0.55, 0.65] as Vec3,
    ].flatMap((q): Pt[] => {
      const s = P(v, q);
      return s ? [s] : [];
    });
  }

  // Fall-line arrows at the crossings
  for (const p of paths) {
    // Fainter behind the windows in the observer view.
    const a = 1 - 0.5 * sw.windows;
    if (p.crossing) keep(screenRuns(v, drawFallArrows(v, phi, p.crossing, p.col, a)));
  }

  // Windows, sight lines and traces (observer view)
  const gammas: { at: Pt | null; bottom: Pt | null; deg: number; col: string }[] = [];
  const windowAngles: string[] = [];
  if (sw.windows > 0) {
    for (const p of paths) {
      if (!p.crossing) continue;
      const m = drawWindow(v, phi, p.declDeg, p.crossing, p.col, sw.windows, sw.trace);
      lines.push(m.outline, m.trace);
      faint.push(...m.marks);
      gammas.push({ at: m.gammaAt, bottom: m.bottomAt, deg: m.gammaDeg, col: p.col });
      windowAngles.push(m.gammaDeg.toFixed(2));
    }
  }
  // Machine-readable γ read off the windows (E2E checks it against the readout).
  canvas.dataset.windowGammaDeg = sw.trace >= 1 ? windowAngles.join(" ") : "";

  // The Suns, running down their paths
  const suns: Pt[] = [];
  for (const p of paths) {
    const H = p.crossing ? runHourAngleDeg(p.crossing, sw.trace) : POLAR_SUN_HOUR_DEG;
    const s = drawSun(v, sunVector(phi, p.declDeg, H), p.col);
    if (s) suns.push(s);
  }
  // The observer
  const you = P(v, [0, 0, 0]);
  if (you) {
    ctx.fillStyle = c.light;
    ctx.beginPath();
    ctx.arc(you[0], you[1], 3.2, 0, FULL_CIRCLE);
    ctx.fill();
  }

  // ---- labels (placed clear of each other and of the lines)
  const caption = `φ = ${tx.fmt.decimal(phi, 1)}°   δ = ${tx.fmt.decimal(d, 1)}°`;
  setLabelFont(ctx, CAPTION_PX, 400);
  const taken: Rect[] = [
    { x: 14, y: h - 14 - CAPTION_PX, w: ctx.measureText(caption).width, h: CAPTION_PX * 1.2 },
    ...suns.map(([x, y]) => ({ x: x - 9, y: y - 9, w: 18, h: 18 })),
  ];
  if (you) taken.push({ x: you[0] - 5, y: you[1] - 5, w: 10, h: 10 });
  const sampled = lines.flatMap((run) => samplePolyline(run, LABEL_SAMPLE_PX));
  const soft = faint.flatMap((run) => samplePolyline(run, LABEL_SAMPLE_PX));
  const obstacles = (): Obstacles => ({
    rects: taken,
    lines: sampled,
    soft,
    bounds: { x: 2, y: 2, w: w - 4, h: h - 4 },
    // Stacked labels 8 px apart, so two never read as one block (tasks 0052, 0054).
    gapYPx: 8,
  });
  // Labels keep their spot from the last frame while it is still free (task 0052).
  const drawn = new Set<string>();
  const drawLabel = (key: string, l: PlacedLabel | undefined, col: string, alpha = 1): void => {
    if (!l) return;
    drawn.add(key);
    kept.set(key, l.id);
    taken.push(l.rect);
    ctx.fillStyle = col;
    ctx.globalAlpha = alpha;
    ctx.fillText(l.text, l.rect.x, baseline(l));
    ctx.globalAlpha = 1;
  };

  // Polar day / night: a message instead of the selected crossing
  if (scene.sel.state !== "ok") {
    const key = scene.sel.state === "midnight" ? "skyMidnightSun" : "skyPolarNight";
    taken.push(...drawNote(ctx, tx.t(key), w, c.rose));
  }
  drawCompass(v, tx, taken);

  if (sw.side > 0.3) {
    const text = tx.t("skySlope", { deg: tx.fmt.decimal(slopeDeg(phi), 1) });
    const best = placeAtFirstFree(ctx, text, tiltAt, w / 2, obstacles(), kept.get("slope"));
    drawLabel("slope", best, c.mark, sw.side);
  }
  const labelAlpha = 1 - sw.windows;
  if (labelAlpha > 0) {
    const ends = axisRuns.flat();
    const top = ends[ends.length - 1];
    if (top)
      drawLabel(
        "axis",
        placeNearPoint(ctx, tx.t("skyAxis"), top, w * 0.45, obstacles(), kept.get("axis")),
        c.mark,
        labelAlpha,
      );
  }
  // The paths' labels before the γ and horizon labels: they have few spots (tasks 0052, 0054).
  const [eqAnchors, selAnchors] = pathAnchors;
  const pathLabel = (key: string, text: string, anchors: Anchor[], col: string): void =>
    drawLabel(key, placePathLabel(ctx, text, anchors, w, obstacles(), kept.get(key)), col);
  if (eqAnchors) pathLabel("equator", tx.t("skyEquator"), eqAnchors, c.cyan);
  if (selAnchors && Math.abs(d) >= 4) {
    pathLabel("selDay", tx.t("skySelectedDay"), selAnchors, c.rose);
  }
  // The γ labels after them: round their arcs and below their windows (task 0054).
  gammas.forEach((gm, i) => {
    if (!gm.at) return;
    const key = `gamma${String(i)}`;
    const text = tx.t("skyGamma", { deg: tx.fmt.decimal(gm.deg, 1) });
    const l = placeGammaLabel(ctx, text, gm.at, gm.bottom, w / 2, obstacles(), kept.get(key));
    drawLabel(key, l, gm.col);
  });
  // Horizon label on the ground, off to the side of the view direction
  const spots = HORIZON_LABEL_SPOTS.flatMap(([dAz, rr]) =>
    [-1, 1].map((sgn) => P(v, scale(azimuthDir(lookAz + 180 + sgn * dAz), rr))),
  ).filter((q): q is Pt => q !== null);
  const horizonAt = kept.get("horizon");
  const horizonLabel = placeHorizonLabel(ctx, tx.t("skyHorizon"), spots, w, obstacles(), horizonAt);
  drawLabel("horizon", horizonLabel, c.dim);
  for (const key of [...kept.keys()]) if (!drawn.has(key)) kept.delete(key);
  // Machine-readable spots of the labels (E2E checks that they are kept).
  canvas.dataset.labelSpots = [...kept].map(([k, id]) => `${k}=${id}`).join(" ");

  setLabelFont(ctx, CAPTION_PX, 400);
  ctx.fillStyle = c.dim;
  ctx.fillText(caption, 14, h - 14);
}
