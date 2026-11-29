/**
 * The Earth in space under the observer's sky (task 0031): globe with day and
 * night, Earth's axis, equator, the observer's latitude circle, sunlight.
 * Drawn in the sky figure's frame (x = East, y = North, z = up) while zooming out.
 */

import { cross, dot, RAD_PER_DEG, scale, sunVector, type Vec3 } from "../../../lib/astro";
import { FULL_CIRCLE } from "../../../lib/canvas";
import type { Text } from "../i18n";
import type { Scene } from "../scene";
import type { Theme } from "../theme";
import {
  add,
  basisPerpendicular,
  circleDirs,
  EARTH_CENTRE,
  EARTH_RADIUS,
  nightOutline,
} from "../zoomGeometry";
import { arrowHead, labeller, segment } from "./earthLabels";
import type { Camera } from "./skyGeometry";

type Pt = readonly [number, number];

/** Projection of the sky figure at the current zoom. */
export interface SkyView {
  P: (v: Vec3) => Pt;
  /** CSS pixels per sphere radius. */
  K: number;
  cam: Camera;
  w: number;
  h: number;
}

/** Earth's axis drawn out to this many Earth radii from the centre. */
const AXIS_LEN = 1.4;
/** Sunlight rays: offsets across the beam (Earth radii) and length beyond the surface. */
const RAY_OFFSETS = [-0.6, 0, 0.6] as const;
const RAY_LEN = 1.5;
const CIRCLE_STEPS = 96;
/** Radius of the latitude angle's arc at the Earth's centre, Earth radii. */
const PHI_ARC = 0.3;

export function drawEarth(
  ctx: CanvasRenderingContext2D,
  v: SkyView,
  scene: Scene,
  hourAngleDeg: number,
  c: Theme,
  tx: Text,
  alpha: number,
  labelAlpha: number,
): () => void {
  if (alpha <= 0) return () => undefined;
  const { P, K, cam } = v;
  const Re = EARTH_RADIUS;
  const phi = scene.latDeg * RAD_PER_DEG;
  const pole: Vec3 = [0, Math.cos(phi), Math.sin(phi)];
  const toCam = scale(cam.f, -1);
  const onGlobe = (d: Vec3): Vec3 => add(EARTH_CENTRE, scale(d, Re));
  const centre = P(EARTH_CENTRE);
  const rPx = K * Re;
  /** Hidden behind the globe (points outside the globe only). */
  const hidden = (p: Vec3): boolean => {
    const rel = add(p, scale(EARTH_CENTRE, -1));
    const q = P(p);
    return dot(rel, toCam) < 0 && Math.hypot(q[0] - centre[0], q[1] - centre[1]) < rPx;
  };

  ctx.save();
  ctx.globalAlpha = alpha;

  // Globe, day side
  ctx.fillStyle = c.earth;
  ctx.beginPath();
  ctx.arc(centre[0], centre[1], rPx, 0, FULL_CIRCLE);
  ctx.fill();

  // Night side of the selected day; the Sun turns with the animated hour angle.
  const sun = sunVector(scene.latDeg, scene.declDeg, hourAngleDeg);
  const night = nightOutline(sun, cam.f);
  ctx.fillStyle = c.alpha(c.ink, 0.72);
  let nightLabelAt: Pt | undefined;
  if (night.kind === "full") {
    ctx.beginPath();
    ctx.arc(centre[0], centre[1], rPx, 0, FULL_CIRCLE);
    ctx.fill();
    nightLabelAt = centre;
  } else if (night.kind === "part") {
    const pts = night.dirs.map((d) => P(onGlobe(d)));
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.fill();
    // Label at the centre of the visible night part, if it is big enough.
    const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    if (Math.hypot(mx - centre[0], my - centre[1]) < rPx * 0.75) nightLabelAt = [mx, my];
  }

  ctx.strokeStyle = c.brassDim;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(centre[0], centre[1], rPx, 0, FULL_CIRCLE);
  ctx.stroke();

  /** A circle on the globe: front half solid, back half faint and dashed. */
  const globeCircle = (dirs: Vec3[], col: string, width: number): void => {
    ctx.strokeStyle = col;
    ctx.lineWidth = width;
    for (let i = 0; i < dirs.length - 1; i++) {
      const a = dirs[i];
      const b = dirs[i + 1];
      if (!a || !b) continue;
      const front = dot(add(a, b), toCam) >= 0;
      ctx.globalAlpha = alpha * (front ? 1 : 0.3);
      ctx.setLineDash(front ? [] : [2, 3]);
      const pa = P(onGlobe(a));
      const pb = P(onGlobe(b));
      ctx.beginPath();
      ctx.moveTo(pa[0], pa[1]);
      ctx.lineTo(pb[0], pb[1]);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = alpha;
  };

  // Observer's latitude circle: the path the observer is carried along in a day.
  const [e1, e2] = basisPerpendicular(pole);
  const latCircle: Vec3[] = [];
  for (let i = 0; i <= CIRCLE_STEPS; i++) {
    const t = (i / CIRCLE_STEPS) * FULL_CIRCLE;
    latCircle.push(
      add(
        scale(pole, Math.sin(phi)),
        scale(add(scale(e1, Math.cos(t)), scale(e2, Math.sin(t))), Math.cos(phi)),
      ),
    );
  }
  // (At the equator it is the equator itself.)
  if (scene.latDeg > 0.5) globeCircle(latCircle, c.ivory, 0.8);
  // Equator (cyan: the celestial equator is its extension into the sky)
  const equator = circleDirs(pole, CIRCLE_STEPS);
  globeCircle(equator, c.cyan, 1.4);

  // Inside the globe (drawn as if transparent): the axis through the centre, and
  // the latitude φ as the angle at the centre between the equator and the observer.
  const up: Vec3 = [0, 0, 1];
  const cosPhi = Math.cos(phi);
  const eqUnder: Vec3 =
    cosPhi > 1e-6 ? scale(add(up, scale(pole, -Math.sin(phi))), 1 / cosPhi) : [0, -1, 0];
  ctx.setLineDash([3, 4]);
  ctx.lineWidth = 1;
  ctx.strokeStyle = c.alpha(c.brass, 0.7);
  segment(ctx, P(add(EARTH_CENTRE, scale(pole, -Re))), P(add(EARTH_CENTRE, scale(pole, Re))));
  ctx.strokeStyle = c.alpha(c.ivory, 0.75);
  segment(ctx, centre, P([0, 0, 0]));
  segment(ctx, centre, P(onGlobe(eqUnder)));
  ctx.setLineDash([]);
  ctx.beginPath();
  for (let i = 0; i <= 16; i++) {
    const t = (i / 16) * phi;
    const d = add(scale(eqUnder, Math.cos(t)), scale(up, Math.sin(t)));
    const q = P(add(EARTH_CENTRE, scale(d, Re * PHI_ARC)));
    if (i) ctx.lineTo(q[0], q[1]);
    else ctx.moveTo(q[0], q[1]);
  }
  ctx.stroke();
  const mid = add(scale(eqUnder, Math.cos(phi / 2)), scale(up, Math.sin(phi / 2)));
  const phiLabelAt = P(add(EARTH_CENTRE, scale(mid, Re * (PHI_ARC + 0.14))));

  // Earth's axis: only the parts outside the globe and not hidden behind it.
  ctx.strokeStyle = c.brass;
  ctx.lineWidth = 1.2;
  for (const sign of [1, -1]) {
    const steps = 12;
    for (let i = 0; i < steps; i++) {
      const fa = 1 + ((AXIS_LEN - 1) * i) / steps;
      const fb = 1 + ((AXIS_LEN - 1) * (i + 1)) / steps;
      const a = add(EARTH_CENTRE, scale(pole, sign * Re * fa));
      const b = add(EARTH_CENTRE, scale(pole, sign * Re * fb));
      if (hidden(a) || hidden(b)) continue;
      segment(ctx, P(a), P(b));
    }
  }

  // Sunlight: parallel rays ending on the day side.
  const beam = cross(sun, cam.f);
  const beamLen = Math.hypot(...beam);
  const across = beamLen < 0.15 ? undefined : scale(beam, 1 / beamLen);
  const rayEnds: Pt[] = [];
  if (across && labelAlpha > 0) {
    ctx.strokeStyle = c.sun;
    ctx.fillStyle = c.sun;
    ctx.lineWidth = 1.2;
    for (const o of RAY_OFFSETS) {
      const off = scale(across, o * Re);
      const toSurface = Math.sqrt(Re * Re - (o * Re) ** 2);
      const end = add(add(EARTH_CENTRE, off), scale(sun, toSurface));
      const start = add(end, scale(sun, RAY_LEN * Re));
      if (hidden(end) && hidden(start)) continue;
      const pe = P(end);
      const ps = P(start);
      ctx.globalAlpha = labelAlpha * (dot(sun, toCam) < -0.2 ? 0.35 : 0.9);
      segment(ctx, ps, pe);
      arrowHead(ctx, ps, pe);
      rayEnds.push(ps);
    }
    ctx.globalAlpha = alpha;
  }

  // Observer
  const me = P([0, 0, 0]);
  ctx.fillStyle = c.ivory;
  ctx.beginPath();
  ctx.arc(me[0], me[1], 3, 0, FULL_CIRCLE);
  ctx.fill();

  ctx.restore();

  // Labels: drawn after the sky (the horizon disc would cover them), faded early.
  if (labelAlpha <= 0) return () => undefined;
  const label = labeller(ctx, v.w);
  return () => {
    ctx.save();
    ctx.globalAlpha = labelAlpha;
    ctx.textBaseline = "middle";
    const north = P(add(EARTH_CENTRE, scale(pole, Re * AXIS_LEN)));
    const south = P(add(EARTH_CENTRE, scale(pole, -Re * AXIS_LEN)));
    const axisEnd = hidden(add(EARTH_CENTRE, scale(pole, Re * AXIS_LEN))) ? south : north;
    // Axis label beyond (steep axis) or above (flat axis) its end, never on the line.
    const dx = axisEnd[0] - centre[0];
    const dy = axisEnd[1] - centre[1];
    const n = Math.hypot(dx, dy) || 1;
    if (Math.abs(dx / n) < 0.3) {
      label(tx.t("earthAxis"), axisEnd[0], axisEnd[1] + (dy / n) * 12, c.brass, "center");
    } else {
      label(tx.t("earthAxis"), axisEnd[0], axisEnd[1] - 10, c.brass, dx > 0 ? "left" : "right");
    }
    // Equator label just outside the globe, at the right end of its front half.
    const eqEnd = equator
      .filter((d) => dot(d, toCam) > 0)
      .map((d) => P(onGlobe(d)))
      .reduce<Pt | undefined>((best, q) => (!best || q[0] > best[0] ? q : best), undefined);
    if (eqEnd) label(tx.t("earthEquator"), eqEnd[0] + 6, eqEnd[1], c.cyan, "left");
    if (nightLabelAt) label(tx.t("earthNight"), nightLabelAt[0], nightLabelAt[1], c.dim, "center");
    const firstRay = rayEnds[rayEnds.length - 1];
    if (firstRay) label(tx.t("earthSunlight"), firstRay[0], firstRay[1] - 10, c.sun, "center");
    label(tx.t("earthYou"), me[0] - 8, me[1] + 10, c.ivory, "right");
    label(tx.t("earthScaleNote"), 14, 18, c.dim, "left", v.w - 28);
    label("φ", phiLabelAt[0], phiLabelAt[1], c.ivory, "center");

    ctx.restore();
  };
}
