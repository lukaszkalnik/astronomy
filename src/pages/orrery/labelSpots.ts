/**
 * Where the figure's labels go (task 0030): for the space view the Sun, the
 * Earth, the Moon, the Earth's axis, both orbits, the day–night boundary
 * (terminator) and the observer's place; for the surface view the Sun, the
 * Moon, the compass points on the horizon and the altitude circles. Turns
 * the scene (positions, camera pose) into candidate boxes in CSS pixels for
 * labelPlacement.ts. Pure, unit-tested.
 */
import {
  add,
  dot,
  length,
  mulMat3Vec3,
  normalize,
  RAD_PER_DEG,
  scale,
  sub,
  type Vec3,
} from "../../lib/astro";
import type { Pt, Rect } from "../../lib/labelLayout";
import { COMPASS_POINTS } from "./compass";
import {
  aroundPoint,
  discRect,
  type LabelRequest,
  type Obstacle,
  type Size,
} from "./labelPlacement";
import { projectDirection } from "./pose";
import type { SceneScale } from "./scale";
import type { SceneLayout } from "./scene";
import { planetLabelled, type Sky } from "./sky";

/** Keys of the space view's labels (catalog `label…`). */
export type SpaceLabelKey =
  "sun" | "earth" | "moon" | "axis" | "earthOrbit" | "moonOrbit" | "terminator" | "observer";

/** The figure's size in CSS px. */
export interface Viewport {
  w: number;
  h: number;
}

/** A camera pose (world or local frame): position only needed for points. */
export interface PoseLike {
  forward: Vec3;
  up: Vec3;
  fovDeg: number;
}

/** Margin between a body's disc (or a point) and its label, px. */
export const LABEL_GAP_PX = 6;
/** The Earth's axis and the observer are labelled once the Earth's disc is at least this big (radius, px). */
export const AXIS_LABEL_FROM_PX = 14;
export const SURFACE_DETAIL_FROM_PX = 60;
/** The axis line (render/bodies.ts) reaches this many Earth radii beyond the centre on each side. */
export const AXIS_LENGTH_RADII = 1.6;
/** Fractions of an orbit ahead of the body where its line is labelled (candidates, best first). */
const ORBIT_LABEL_AT = [0.25, 0.75, 0.5, 0.125, 0.375, 0.625, 0.875];

/** Screen position (px) of a world point, or null behind the camera. */
export function pointToPx(pose: PoseLike & { positionAu: Vec3 }, p: Vec3, vp: Viewport): Pt | null {
  return directionToPx(pose, sub(p, pose.positionAu), vp);
}

/** Screen position (px) of a direction from the camera, or null behind it. */
export function directionToPx(pose: PoseLike, d: Vec3, vp: Viewport): Pt | null {
  const s = projectDirection(pose, d, vp.w / Math.max(1, vp.h));
  return s ? [s.x * vp.w, s.y * vp.h] : null;
}

/** Radius on screen (px) of an angular radius (rad) for a view of `fovDeg` and height `hPx`. */
export function angularRadiusPx(angleRad: number, fovDeg: number, hPx: number): number {
  const tanHalf = Math.tan((fovDeg / 2) * RAD_PER_DEG);
  return (Math.tan(Math.min(angleRad, 1.5)) / tanHalf) * (hPx / 2);
}

/** Radius on screen (px) of a sphere of `radiusAu` at `centre`, seen from `pose`. */
function sphereRadiusPx(
  pose: PoseLike & { positionAu: Vec3 },
  centre: Vec3,
  radiusAu: number,
  vp: Viewport,
): number {
  const dist = length(sub(centre, pose.positionAu));
  if (!(dist > radiusAu)) return Infinity;
  return angularRadiusPx(Math.asin(radiusAu / dist), pose.fovDeg, vp.h);
}

function inside(p: Pt, vp: Viewport): boolean {
  return p[0] >= 0 && p[0] <= vp.w && p[1] >= 0 && p[1] <= vp.h;
}

export interface SpaceInput {
  pose: PoseLike & { positionAu: Vec3 };
  vp: Viewport;
  sc: SceneScale;
  layout: SceneLayout;
  /** The observer's zenith (world frame, unit), or null when the observer is not drawn. */
  observerUp: Vec3 | null;
  /** Points of the Earth's and the Moon's orbit as drawn (world frame, AU), starting at the body. */
  earthOrbitAu: readonly Vec3[];
  moonOrbitAu: readonly Vec3[];
  size(key: SpaceLabelKey): Size;
}

export interface Spots<K extends string> {
  requests: LabelRequest<K>[];
  obstacles: Obstacle[];
  lines: Pt[];
}

/** Distance (px) from `p` to the nearest segment of the polyline `line` (gaps at null points). */
export function distanceToLinePx(p: Pt, line: readonly (Pt | null)[]): number {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1];
    const b = line[i];
    if (!a || !b) continue;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len2 = dx * dx + dy * dy;
    const u =
      len2 > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2)) : 0;
    best = Math.min(best, Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy));
  }
  return best;
}

/**
 * The box of `size` just outside a point `p` of an orbit, on the side away
 * from the orbit's centre `c` on screen: its centre `gapPx` plus its half
 * extent beyond `p` along the direction c → p.
 */
export function outsideBox(p: Pt, c: Pt, gapPx: number, size: Size): Rect | null {
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  const len = Math.hypot(dx, dy);
  if (!(len > 1)) return null;
  const ux = dx / len;
  const uy = dy / len;
  const reach = gapPx + Math.abs(ux) * (size.w / 2) + Math.abs(uy) * (size.h / 2);
  return {
    x: p[0] + ux * reach - size.w / 2,
    y: p[1] + uy * reach - size.h / 2,
    w: size.w,
    h: size.h,
  };
}

/** Fallback anchors when none of the usual points is on screen: up to this many points of the line in view. */
const ORBIT_FALLBACK_POINTS = 6;

/**
 * Candidate boxes for an orbit's label (task 0036). Points of the orbit ahead
 * of its body (those on screen) are tried farthest from the other orbit's
 * line first, so the label cannot be read as naming that line; at each point
 * the box outside the orbit (away from its centre `centre` on screen) comes
 * first, then the boxes all round it. When none of these points is on screen
 * (close-ups: the Earth's orbit leaves the figure) a few points of the line
 * that are in view are used. `accept` turns down boxes not clearly nearer
 * their own line than the other orbit's (by a label's height).
 */
function orbitCandidates(
  pts: readonly (Pt | null)[],
  centre: Pt | null,
  other: readonly (Pt | null)[],
  size: Size,
  vp: Viewport,
): { candidates: Rect[]; accept: (box: Rect) => boolean } {
  const n = Math.max(1, pts.length);
  let anchors: Pt[] = [];
  for (const f of ORBIT_LABEL_AT) {
    const p = pts[Math.round(f * pts.length) % n];
    if (p && inside(p, vp)) anchors.push(p);
  }
  if (anchors.length === 0) {
    const shown = pts.filter((p): p is Pt => p !== null && inside(p, vp));
    const step = Math.max(1, Math.floor(shown.length / ORBIT_FALLBACK_POINTS));
    anchors = shown.filter((_, i) => i % step === Math.floor(step / 2));
  }
  // Farthest from the other orbit first (stable sort keeps the order along the orbit otherwise).
  const ranked = anchors
    .map((p) => ({ p, rival: distanceToLinePx(p, other) }))
    .sort(
      (a, b) => Math.min(b.rival, 4 * (size.w + size.h)) - Math.min(a.rival, 4 * (size.w + size.h)),
    );
  const candidates: Rect[] = [];
  const anchorOf = new Map<Rect, (typeof ranked)[number]>();
  const push = (box: Rect, a: (typeof ranked)[number]): void => {
    candidates.push(box);
    anchorOf.set(box, a);
  };
  for (const a of ranked) {
    const box = centre ? outsideBox(a.p, centre, LABEL_GAP_PX, size) : null;
    if (box) push(box, a);
  }
  for (const a of ranked) for (const box of aroundPoint(a.p, LABEL_GAP_PX, size)) push(box, a);
  // A box not clearly nearer its own line (by a label's height) could read as naming the
  // other orbit – e.g. where the lines cross: better no label than a wrong one. Cheap
  // test first (this runs every frame): the box centre c is at most r = |c − anchor| from
  // its own line and at least rival(anchor) − r from the other one.
  const accept = (box: Rect): boolean => {
    const a = anchorOf.get(box);
    if (!a) return false;
    const c: Pt = [box.x + box.w / 2, box.y + box.h / 2];
    const r = Math.hypot(c[0] - a.p[0], c[1] - a.p[1]);
    if (a.rival > 2 * r + size.h) return true;
    return distanceToLinePx(c, pts) + size.h < distanceToLinePx(c, other);
  };
  return { candidates, accept };
}

/** Labels of the space view, best first: bodies, then axis, orbits, terminator, observer. */
export function spaceLabelSpots(inp: SpaceInput): Spots<SpaceLabelKey> {
  const { pose, vp, sc, layout } = inp;
  const requests: LabelRequest<SpaceLabelKey>[] = [];
  const obstacles: Obstacle[] = [];
  const bodies: [SpaceLabelKey, Vec3, number][] = [
    ["sun", [0, 0, 0], sc.sunRadiusAu],
    ["earth", layout.earthAu, sc.earthRadiusAu],
    ["moon", layout.moonAu, sc.moonRadiusAu],
  ];
  let earthPx: { p: Pt; r: number } | null = null;
  let sunPx: Pt | null = null;
  for (const [key, centre, radiusAu] of bodies) {
    const p = pointToPx(pose, centre, inp.vp);
    if (!p) continue;
    const r = sphereRadiusPx(pose, centre, radiusAu, vp);
    if (key === "earth") earthPx = { p, r };
    if (key === "sun") sunPx = p;
    obstacles.push({ rect: discRect(p, r), body: key });
    requests.push({ key, candidates: aroundPoint(p, r + LABEL_GAP_PX, inp.size(key)) });
  }

  const project = (pts: readonly Vec3[]): (Pt | null)[] => pts.map((q) => pointToPx(pose, q, vp));
  const earthOrbit = project(inp.earthOrbitAu);
  const moonOrbit = project(inp.moonOrbitAu);
  const lines: Pt[] = [...earthOrbit, ...moonOrbit].filter((p): p is Pt => p !== null);

  const toCamera = normalize(sub(pose.positionAu, layout.earthAu));
  const R = sc.earthRadiusAu;
  if (earthPx && earthPx.r >= AXIS_LABEL_FROM_PX) {
    const axis = mulMat3Vec3(layout.earthToEcliptic, [0, 0, 1]);
    // The north end of the axis line, or the south end when the north end is turned away.
    const end = dot(axis, toCamera) >= -0.3 ? axis : scale(axis, -1);
    const tip = pointToPx(pose, add(layout.earthAu, scale(end, AXIS_LENGTH_RADII * R)), vp);
    if (tip) {
      requests.push({ key: "axis", candidates: aroundPoint(tip, LABEL_GAP_PX, inp.size("axis")) });
      const c = earthPx.p;
      for (let k = 0; k <= 8; k++) {
        lines.push([c[0] + ((tip[0] - c[0]) * k) / 8, c[1] + ((tip[1] - c[1]) * k) / 8]);
      }
    }
  }
  requests.push({
    key: "earthOrbit",
    ...orbitCandidates(earthOrbit, sunPx, moonOrbit, inp.size("earthOrbit"), vp),
  });
  requests.push({
    key: "moonOrbit",
    ...orbitCandidates(moonOrbit, earthPx?.p ?? null, earthOrbit, inp.size("moonOrbit"), vp),
  });

  if (earthPx && earthPx.r >= SURFACE_DETAIL_FROM_PX) {
    // The day–night boundary is the circle where the sunlight grazes the Earth
    // (perpendicular to the Sun's direction); its point nearest the camera is labelled.
    const toSun = normalize(scale(layout.earthAu, -1));
    const across = sub(toCamera, scale(toSun, dot(toCamera, toSun)));
    if (length(across) > 0.05) {
      const p = pointToPx(pose, add(layout.earthAu, scale(normalize(across), R)), vp);
      if (p && inside(p, vp)) {
        requests.push({
          key: "terminator",
          onBody: "earth",
          candidates: aroundPoint(p, LABEL_GAP_PX, inp.size("terminator")),
        });
      }
    }
    const up = inp.observerUp;
    if (up && dot(up, toCamera) > 0.2) {
      const p = pointToPx(pose, add(layout.earthAu, scale(up, R)), vp);
      if (p && inside(p, vp)) {
        requests.push({
          key: "observer",
          onBody: "earth",
          candidates: aroundPoint(p, LABEL_GAP_PX, inp.size("observer")),
        });
      }
    }
  }
  return { requests, obstacles, lines };
}

/** Altitudes (deg) of the labelled circles of the surface view, labelled at these azimuths. */
export const GRID_ALTITUDES_DEG = [30, 60];
export const GRID_LABEL_AZIMUTHS_DEG = [0, 45, 90, 135, 180, 225, 270, 315];

/** Unit vector in the local frame (east, north, up) at azimuth / altitude (deg). */
export function localDirection(azDeg: number, altDeg: number): Vec3 {
  const az = azDeg * RAD_PER_DEG;
  const alt = altDeg * RAD_PER_DEG;
  return [Math.cos(alt) * Math.sin(az), Math.cos(alt) * Math.cos(az), Math.sin(alt)];
}

export interface SurfaceInput {
  /** The camera in the observer's local frame (east, north, up). */
  pose: PoseLike;
  vp: Viewport;
  sky: Sky;
  /** Sun and Moon drawn this many times their true size. */
  bodyScale: number;
  /** How far the horizon is drawn below the level on the way down, deg (pose.ts); 0 on the ground. */
  horizonDipDeg: number;
  /** How visible the stars and planets are, 0 (day) … 1 (dark night) – sky.ts `starVisibility`. */
  starVisibility: number;
  size(key: string): Size;
}

/** Radius kept free around a planet's point, px (the largest point is 6 px across). */
const PLANET_DOT_PX = 3;

/** Key of a compass label (`compass.compassN`) and of an altitude label (`grid.30.90`). */
export const compassLabelKey = (catalogKey: string): string => `compass.${catalogKey}`;
export const planetLabelKey = (planet: string): string => `planet.${planet}`;
export const gridLabelKey = (altDeg: number, azDeg: number): string =>
  ["grid", altDeg, azDeg].join(".");

/**
 * Labels of the surface view, best first: Sun and Moon (when above the
 * horizon), the planets bright enough to be seen (task 0037), the main
 * compass points, the others, then the circles' degrees.
 * Compass points sit just above the horizon (else just below), centred on
 * their direction; degrees right (else left) of their circle's point.
 */
export function surfaceLabelSpots(inp: SurfaceInput): Spots<string> {
  const { pose, vp } = inp;
  const requests: LabelRequest[] = [];
  const obstacles: Obstacle[] = [];
  const bodies: [string, Sky["sun"]][] = [
    ["skySun", inp.sky.sun],
    ["skyMoon", inp.sky.moon],
  ];
  for (const [key, b] of bodies) {
    const p = directionToPx(pose, b.dir, vp);
    const radiusRad = b.radiusDeg * inp.bodyScale * RAD_PER_DEG;
    if (!p || b.altDeg + b.radiusDeg * inp.bodyScale < 0) continue;
    const r = angularRadiusPx(radiusRad, pose.fovDeg, vp.h);
    obstacles.push({ rect: discRect(p, r), body: key });
    requests.push({ key, candidates: aroundPoint(p, r + LABEL_GAP_PX, inp.size(key)) });
  }
  // Brightest planet first.
  const planets = inp.sky.planets
    .filter((pl) => planetLabelled(pl, inp.starVisibility))
    .sort((a, b) => a.mag - b.mag);
  for (const pl of planets) {
    const p = directionToPx(pose, pl.dir, vp);
    if (!p || !inside(p, vp)) continue;
    const key = planetLabelKey(pl.key);
    obstacles.push({ rect: discRect(p, PLANET_DOT_PX), body: key });
    requests.push({ key, candidates: aroundPoint(p, PLANET_DOT_PX + LABEL_GAP_PX, inp.size(key)) });
  }
  const sorted = [...COMPASS_POINTS].sort((a, b) => Number(b.main) - Number(a.main));
  for (const { key, azDeg } of sorted) {
    const p = directionToPx(pose, localDirection(azDeg, -inp.horizonDipDeg), vp);
    if (!p || !inside(p, vp)) continue;
    const k = compassLabelKey(key);
    const { w, h } = inp.size(k);
    requests.push({
      key: k,
      candidates: [
        { x: p[0] - w / 2, y: p[1] - 4 - h, w, h },
        { x: p[0] - w / 2, y: p[1] + 4, w, h },
      ],
    });
  }
  for (const altDeg of GRID_ALTITUDES_DEG) {
    for (const azDeg of GRID_LABEL_AZIMUTHS_DEG) {
      const p = directionToPx(pose, localDirection(azDeg, altDeg), vp);
      if (!p || !inside(p, vp)) continue;
      const k = gridLabelKey(altDeg, azDeg);
      const { w, h } = inp.size(k);
      requests.push({
        key: k,
        candidates: [
          { x: p[0] + 4, y: p[1] - 2 - h, w, h },
          { x: p[0] - 4 - w, y: p[1] - 2 - h, w, h },
          { x: p[0] + 4, y: p[1] + 2, w, h },
        ],
      });
    }
  }
  return { requests, obstacles, lines: [] };
}
