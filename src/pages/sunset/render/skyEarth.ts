/**
 * The Earth in space under the observer's sky (task 0031): globe with day and
 * night, Earth's axis, equator, the observer's latitude circle, sunlight.
 * Drawn in the sky figure's frame (x = East, y = North, z = up) while zooming out.
 */

import { dot, RAD_PER_DEG, scale, sunVector, type Vec3 } from "../../../lib/astro";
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
  hiddenByGlobe,
  nightOutline,
  sunRays,
  type SunRay,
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
/** Points per ray when testing which parts are hidden behind the globe. */
const RAY_SAMPLES = 24;
/** Rays start at least this far inside the canvas; at the top, below the scale note. */
const RAY_EDGE_PX = 8;
const RAY_TOP_PX = 32;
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
  const hidden = (p: Vec3): boolean => hiddenByGlobe(p, toCam);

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

  // Sunlight: parallel rays ending on the lit side; parts behind the globe are
  // hidden, and a ray is shortened so it starts inside the picture.
  const sunlightLabelAt: Pt[] = [];
  if (labelAlpha > 0) {
    ctx.strokeStyle = c.sun;
    ctx.fillStyle = c.sun;
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = labelAlpha * 0.9;
    sunRays(sun, toCam).forEach((ray, i) => {
      const start = startInside(ray, P, v.w, v.h);
      const pts: Vec3[] = [];
      for (let k = 0; k <= RAY_SAMPLES; k++) {
        const f = k / RAY_SAMPLES;
        pts.push(add(scale(start, 1 - f), scale(ray.end, f)));
      }
      for (let k = 0; k < RAY_SAMPLES; k++) {
        const a = pts[k];
        const b = pts[k + 1];
        if (a && b && !hidden(a) && !hidden(b)) segment(ctx, P(a), P(b));
      }
      const ps = P(start);
      if (ray.endVisible) arrowHead(ctx, ps, P(ray.end));
      // Label candidates: above / below each ray's start, the middle ray first.
      if (!hidden(start)) {
        const spots: Pt[] = [
          [ps[0], ps[1] - 10],
          [ps[0], ps[1] + 10],
        ];
        if (i === 1) sunlightLabelAt.unshift(...spots);
        else sunlightLabelAt.push(...spots);
      }
    });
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
  const { label, reserve } = labeller(ctx, v.w, v.h);
  return () => {
    ctx.save();
    ctx.globalAlpha = labelAlpha;
    ctx.textBaseline = "middle";
    // First, at a fixed spot: the other labels give way to it.
    label(tx.t("earthSphereNote"), [14, 18], c.dim, "left", v.w - 28);
    const north = P(add(EARTH_CENTRE, scale(pole, Re * AXIS_LEN)));
    const south = P(add(EARTH_CENTRE, scale(pole, -Re * AXIS_LEN)));
    const axisEnd = hidden(add(EARTH_CENTRE, scale(pole, Re * AXIS_LEN))) ? south : north;
    // Axis label beyond (steep axis) or above (flat axis) its end, never on the line.
    const dx = axisEnd[0] - centre[0];
    const dy = axisEnd[1] - centre[1];
    const n = Math.hypot(dx, dy) || 1;
    if (Math.abs(dx / n) < 0.3) {
      label(tx.t("earthAxis"), [axisEnd[0], axisEnd[1] + (dy / n) * 12], c.brass, "center");
    } else {
      label(tx.t("earthAxis"), [axisEnd[0], axisEnd[1] - 10], c.brass, dx > 0 ? "left" : "right");
    }
    // Equator label just outside the globe, at the right end of its front half.
    const eqEnd = equator
      .filter((d) => dot(d, toCam) > 0)
      .map((d) => P(onGlobe(d)))
      .reduce<Pt | undefined>((best, q) => (!best || q[0] > best[0] ? q : best), undefined);
    if (eqEnd) label(tx.t("earthEquator"), [eqEnd[0] + 6, eqEnd[1]], c.cyan, "left");
    if (nightLabelAt) label(tx.t("earthNight"), nightLabelAt, c.dim, "center");
    label(tx.t("earthYou"), [me[0] - 8, me[1] + 10], c.ivory, "right");
    label("φ", phiLabelAt, c.ivory, "center");
    // Last: the only label that moves with the animation, so it gives way –
    // also to the sky bubble with its suns.
    if (sunlightLabelAt.length) {
      reserve({ x: me[0] - K, y: me[1] - K, w: 2 * K, h: 2 * K });
      label(tx.t("earthSunlight"), sunlightLabelAt, c.sun, "center");
    }

    ctx.restore();
  };
}

/** Start of a ray moved towards its end until it lies inside the canvas. */
function startInside(ray: SunRay, P: (v: Vec3) => Pt, w: number, h: number): Vec3 {
  const inside = (q: Pt): boolean =>
    q[0] >= RAY_EDGE_PX && q[0] <= w - RAY_EDGE_PX && q[1] >= RAY_TOP_PX && q[1] <= h - RAY_EDGE_PX;
  let f = 1;
  let start = ray.start;
  while (!inside(P(start)) && f > 0.2) {
    f *= 0.9;
    start = add(scale(ray.start, f), scale(ray.end, 1 - f));
  }
  return start;
}
