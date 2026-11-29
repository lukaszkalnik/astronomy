/** Figure 1: the celestial sphere with both daily paths, seen from a draggable camera. */

import { dot, RAD_PER_DEG, scale, sunVector, type Vec3 } from "../../../lib/astro";
import { FULL_CIRCLE, fitCanvas, setMonoFont } from "../../../lib/canvas";
import type { Text } from "../i18n";
import type { Scene } from "../scene";
import type { SunsetState } from "../state";
import type { Theme } from "../theme";
import { samplePolyline, type Obstacles, type Rect } from "../../../lib/labelLayout";
import { angleInsetLayout, drawAngleInset } from "./skyInset";
import {
  baseline,
  placeAxisLabel,
  placeHorizonLabel,
  placePathLabel,
  type PlacedLabel,
} from "./skyLabels";
import { camera, eachSegment, visibleRuns } from "./skyGeometry";
import { drawEarth } from "./skyEarth";
import { angleArc, clipOutsideGlobe, drawCompass, sunDot } from "./skyMarks";
import { smoothstep, zoomLayers, zoomView } from "../zoomGeometry";
import {
  behindEarth,
  earthAxis,
  blendCameras,
  framedCamera,
  framedView,
  sunFrameCamera,
  sunFrameTurnDeg,
  sunFrameWeight,
} from "../frameGeometry";
import { facedPath, projectedAngleDeg, setPoint, skyCameraDeg } from "../faceGeometry";
import { drawFaceMarks, tangentOutline } from "./skyFace";

type Pt = readonly [number, number];

/** Spacing of the points that stand for a drawn line when placing labels. */
const LABEL_SAMPLE_PX = 2;
const CAPTION_PX = 10;

/** Below this |declination| the selected path is not labelled (it lies on the equator). */
const LABEL_MIN_DECL_DEG = 4;
/** Horizon label: fractions of the disc radius from the centre towards the viewer. */
const HORIZON_LABEL_RADII = [0.78, 0.6, 0.45] as const;
/** Candidate spots for the horizon label: steps round the disc from its front point. */
const HORIZON_LABEL_STEPS = [0, -1, 1, -2, 2, -3, 3] as const;
const HORIZON_LABEL_STEP_RAD = 0.35;
/** Face view: drop of the extra horizon-label spots below the (edge-on) horizon. */
const HORIZON_LABEL_BELOW_PX = 15;

/** The face-view marks fade in over this first part of the turn. */
const FACE_MARKS_FADE = 0.15;

/** Step of the hour angle when sampling a daily path, degrees. */
const PATH_STEP_DEG = 1.5;

export function drawSky(
  canvas: HTMLCanvasElement,
  st: SunsetState,
  scene: Scene,
  c: Theme,
  tx: Text,
): void {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = c.ink2;
  ctx.fillRect(0, 0, w, h);

  // Zoom (task 0031): at st.zoom = 1 the view is radius 1 around the observer.
  // Face view (task 0032): blended towards looking at the setting point.
  const camDeg = skyCameraDeg(st, scene);
  const userCam = camera(camDeg.azDeg, camDeg.elDeg);
  const faced = facedPath(scene);
  const face = faced.g.state === "ok" ? st.face : 0;
  // Frame of reference (task 0033): the Sun frame turns the camera round the
  // Earth's axis; its camera shows the sunlight running to the right (task 0034).
  const frameW = sunFrameWeight(st.frame, st.zoom);
  const view = framedView(zoomView(st.zoom), frameW);
  const layers = zoomLayers(st.zoom);
  const R = Math.min(w, h) * 0.4;
  const K = R / view.viewRadius;
  const { cam, ox, oy } = framedCamera(
    blendCameras(userCam, sunFrameCamera(st.latDeg, scene.declDeg, st.sunTiltDeg), frameW),
    view.target,
    earthAxis(st.latDeg),
    sunFrameTurnDeg(frameW, st.hourAngleDeg),
  );
  const cx = w / 2;
  const cy = h * 0.53;
  const P = (v: Vec3): Pt => [cx + K * (dot(v, cam.r) - ox), cy - K * (dot(v, cam.u) - oy)];
  const depth = (v: Vec3): number => dot(v, cam.f);
  const line = (p1: Pt, p2: Pt): void => {
    ctx.beginPath();
    ctx.moveTo(p1[0], p1[1]);
    ctx.lineTo(p2[0], p2[1]);
    ctx.stroke();
  };

  const { latDeg: phi, declDeg: d } = scene;

  // Star field (fixed pseudo-random pattern)
  ctx.save();
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 70; i++) {
    const a = i * 2.399;
    const rr = R * 1.45 * Math.sqrt((i % 37) / 37);
    const x = cx + Math.cos(a * 3.1) * rr;
    const y = cy + Math.sin(a * 2.3) * rr * 0.75;
    ctx.fillStyle = c.line;
    ctx.fillRect(x, y, 1, 1);
  }
  ctx.restore();

  const v = { P, K, cam, w, h };
  const earthLabels = drawEarth(
    ctx,
    v,
    scene,
    st.hourAngleDeg,
    c,
    tx,
    layers.earth,
    layers.earthLabels,
  );
  // Sun frame (task 0033): your place turns to the far side of the Earth –
  // then the globe hides your sky where they overlap on screen.
  ctx.save();
  if (frameW > 0 && layers.earth > 0 && behindEarth(cam)) clipOutsideGlobe(ctx, P, K, w, h);
  if (layers.bubble > 0) {
    // Outline of the (enlarged) celestial sphere around the observer
    const o = P([0, 0, 0]);
    ctx.strokeStyle = c.alpha(c.ivory, 0.35 * layers.bubble);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(o[0], o[1], K, 0, FULL_CIRCLE);
    ctx.stroke();
  }

  /** Sample a daily path and draw its part below the horizon dashed. */
  function track(dd: number, col: string): Vec3[] {
    const pts: Vec3[] = [];
    for (let H = 0; H <= 360; H += PATH_STEP_DEG) pts.push(sunVector(phi, dd, H));
    ctx.lineWidth = 1.6;
    eachSegment(pts, (a, b) => {
      if (!(a[2] < 0 && b[2] < 0)) return;
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.22 * layers.belowHorizon;
      ctx.setLineDash([3, 4]);
      line(P(a), P(b));
    });
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    return pts;
  }
  const ptsEq = track(0, c.cyan);
  const ptsSel = track(d, c.rose);

  // Horizon disc
  const hp: Pt[] = [];
  for (let a = 0; a <= 360; a += 3) {
    const t = a * RAD_PER_DEG;
    hp.push(P([Math.sin(t), Math.cos(t), 0]));
  }
  ctx.beginPath();
  hp.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.closePath();
  ctx.fillStyle = c.alpha(c.ink, 0.86);
  ctx.fill();
  ctx.strokeStyle = c.brassDim;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Celestial axis
  const pole: Vec3 = [0, Math.cos(phi * RAD_PER_DEG), Math.sin(phi * RAD_PER_DEG)];
  const a1 = P(scale(pole, -1.25));
  const a2 = P(scale(pole, 1.25));
  ctx.strokeStyle = c.brassDim;
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1;
  line(a1, a2);
  ctx.setLineDash([]);

  // Everything the labels must keep clear of (task 0024).
  const inset = angleInsetLayout(ctx, w, h, tx);
  const caption = `φ = ${tx.fmt.decimal(st.latDeg, 1)}°   δ = ${tx.fmt.decimal(d, 1)}°`;
  setMonoFont(ctx, CAPTION_PX, 400);
  const captionRect: Rect = {
    x: 14,
    y: h - 14 - CAPTION_PX,
    w: ctx.measureText(caption).width,
    h: CAPTION_PX * 1.2,
  };
  // Tangent plane and on-screen angle while turning or dragging (task 0032)
  const sp = setPoint(phi, faced.declDeg, faced.g);
  // Machine-readable angle on screen (E2E checks it against γ)
  canvas.dataset.screenAngleDeg = sp
    ? (projectedAngleDeg(cam, sp.tPath, sp.tHorizon)?.toFixed(2) ?? "")
    : "";
  const faceAlpha = (st.dragging ? 1 : smoothstep(0, FACE_MARKS_FADE, face)) * layers.skyLabels;
  const square = sp && faceAlpha > 0 ? tangentOutline(sp, P) : [];
  const lines = [
    ...visibleRuns(ptsEq).map((r) => r.map(P)),
    ...visibleRuns(ptsSel).map((r) => r.map(P)),
    hp,
    square,
  ].flatMap((run) => samplePolyline(run, LABEL_SAMPLE_PX));
  const taken: Rect[] = [inset.box, captionRect];
  const obstacles = (): Obstacles => ({
    rects: taken,
    lines,
    bounds: { x: 2, y: 2, w: w - 4, h: h - 4 },
  });

  drawCompass({ ctx, P, c }, cam, face, layers.compass, tx, taken);

  const drawLabel = (l: PlacedLabel | undefined, col: string): void => {
    if (!l) return;
    taken.push(l.rect);
    ctx.fillStyle = col;
    ctx.globalAlpha = layers.skyLabels;
    ctx.fillText(l.text, l.rect.x, baseline(l));
    ctx.globalAlpha = 1;
  };
  drawLabel(placeAxisLabel(ctx, tx.t("skyAxis"), [a2, a1], w * 0.45, obstacles()), c.brass);

  /** The part of a path above the horizon; the far side of the sphere is faded. */
  function upper(pts: Vec3[], col: string): void {
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 1;
    eachSegment(pts, (a, b) => {
      if (a[2] < 0 || b[2] < 0) return;
      // Far side faded – in the face view the side behind you instead.
      ctx.globalAlpha = depth(a) > 0 ? 0.45 + 0.55 * face : 1 - 0.8 * face;
      line(P(a), P(b));
    });
    ctx.globalAlpha = 1;
  }
  upper(ptsEq, c.cyan);
  upper(ptsSel, c.rose);

  // Horizon label inside the disc, near its front edge if that is clear of the
  // paths (they move with season and latitude), else further round or inwards.
  const front = Math.atan2(-cam.f[0], -cam.f[1]);
  const spots = HORIZON_LABEL_RADII.flatMap((rr) =>
    HORIZON_LABEL_STEPS.map((k) => {
      const az = front + k * HORIZON_LABEL_STEP_RAD;
      return P([Math.sin(az) * rr, Math.cos(az) * rr, 0]);
    }),
  );
  // Seen edge on (face view, task 0032) the disc is a line: also try just below it.
  if (face > 0) spots.push(...spots.map(([x, y]): Pt => [x, y + HORIZON_LABEL_BELOW_PX]));
  drawLabel(placeHorizonLabel(ctx, tx.t("skyHorizon"), spots, w, obstacles()), c.dim);

  // Path names (task 0023); the equinox path lies on the celestial equator.
  const upperScreen = (pts: Vec3[]): Pt[] => visibleRuns(pts).flat().map(P);
  drawLabel(placePathLabel(ctx, tx.t("skyEquator"), upperScreen(ptsEq), w, obstacles()), c.cyan);
  // Same path at the equinox; a second label would overlap.
  if (Math.abs(d) >= LABEL_MIN_DECL_DEG) {
    drawLabel(
      placePathLabel(ctx, tx.t("skySelectedDay"), upperScreen(ptsSel), w, obstacles()),
      c.rose,
    );
  }

  const marks = { ctx, P, phi, c };
  angleArc(marks, 0, scene.eq, c.cyan);
  if (scene.showSel) angleArc(marks, d, scene.sel, c.rose);

  if (sp && faced.g.state === "ok" && faceAlpha > 0) {
    drawFaceMarks(
      { ctx, P, cam, c, tx, w },
      sp,
      faced.g.gammaDeg,
      scene.showSel ? c.rose : c.cyan,
      faceAlpha,
      obstacles(),
      taken,
    );
  }
  sunDot(marks, 0, st.hourAngleDeg, c.cyan);
  sunDot(marks, d, st.hourAngleDeg, c.rose);
  ctx.restore();

  earthLabels();
  if (layers.skyLabels > 0) {
    ctx.globalAlpha = layers.skyLabels;
    drawAngleInset(ctx, inset, scene, c, tx);
    ctx.globalAlpha = 1;
  }

  // Caption inside the figure
  setMonoFont(ctx, CAPTION_PX, 400);
  ctx.fillStyle = c.dim;
  ctx.fillText(caption, 14, h - 14);
}

/** Camera drag: degrees of azimuth / elevation per CSS pixel. */
export const DRAG_AZ_PER_PX = 0.45;
export const DRAG_EL_PER_PX = 0.35;
