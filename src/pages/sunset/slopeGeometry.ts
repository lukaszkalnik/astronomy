/**
 * Geometry of the "one slope, two paths" figure (task 0049); its camera is
 * in slopeCamera.ts. Pure functions
 * in the observer's frame: x = East, y = North, z = up, celestial sphere of
 * radius 1 around the observer at the origin.
 *
 * Every daily circle of the Sun lies in a plane perpendicular to the
 * celestial axis, so all of them have the same tilt 90° − φ against the
 * horizon, about the east–west line. The steepest way down within such a
 * plane – its fall line – points north and down, (0, sin φ, −cos φ). At the
 * equinox the Sun crosses the horizon due west, moving straight down the
 * fall line (γ = 90° − φ); on other days the crossing point lies further
 * north or south, and part of the motion runs level, along the east–west
 * line, so the path meets the horizon at a flatter angle γ.
 */

import {
  add,
  cross,
  DEG_PER_RAD,
  dot,
  normalize,
  RAD_PER_DEG,
  scale,
  sunPathTangent,
  sunVector,
  type SunsetGeometry,
  type Vec3,
} from "../../lib/astro";

export function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

/** Smooth 0 → 1 between `a` and `b`. */
export function smoothstep(a: number, b: number, x: number): number {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

/** Unit vector to the horizon point at azimuth `azDeg` (from North, clockwise). */
export function azimuthDir(azDeg: number): Vec3 {
  const a = azDeg * RAD_PER_DEG;
  return [Math.sin(a), Math.cos(a), 0];
}

/** The tilt of every daily circle against the horizon, 90° − φ (degrees). */
export function slopeDeg(latDeg: number): number {
  return 90 - latDeg;
}

/** Unit vector down the fall line of the daily-circle planes: north and down. */
export function fallLine(latDeg: number): Vec3 {
  const p = latDeg * RAD_PER_DEG;
  return [0, Math.sin(p), -Math.cos(p)];
}

/** The level direction within the daily-circle planes: the east–west line (towards East). */
export const LEVEL_DIR: Vec3 = [1, 0, 0];

/** Where a daily path crosses the horizon at sunset. */
export interface Crossing {
  /** Unit vector to the crossing point (on the horizon). */
  p0: Vec3;
  /** Unit tangent of the path there, in the direction of motion (downwards). */
  tPath: Vec3;
  /** Sunset azimuth, degrees from North, clockwise. */
  azDeg: number;
  /** Hour angle of sunset H₀, degrees. */
  hourAngleDeg: number;
}

/** Crossing of the path with declination δ at latitude φ (degrees); undefined without a sunset. */
export function crossingOf(
  latDeg: number,
  declDeg: number,
  g: SunsetGeometry,
): Crossing | undefined {
  if (g.state !== "ok") return undefined;
  const H0 = g.hourAngleSetDeg;
  return {
    p0: sunVector(latDeg, declDeg, H0),
    tPath: sunPathTangent(latDeg, declDeg, H0),
    azDeg: g.azSetDeg,
    hourAngleDeg: H0,
  };
}

/** The Sun's motion split into "down the slope" and "sideways, level". */
export interface MotionSplit {
  /** Part along the fall line (loses height). */
  down: Vec3;
  /** Part along the east–west line (no change of height). */
  side: Vec3;
  /** Share of the motion down the fall line (cosine of the angle between them), 0…1. */
  downShare: number;
}

/**
 * Split the unit path tangent into its fall-line and level parts. Both lie in
 * the plane of the daily circle, so `down + side = tPath`. The height lost per
 * unit of path is `downShare · cos φ`, which is sin γ.
 */
export function splitMotion(latDeg: number, tPath: Vec3): MotionSplit {
  const fl = fallLine(latDeg);
  const a = dot(tPath, fl);
  const b = dot(tPath, LEVEL_DIR);
  return { down: scale(fl, a), side: scale(LEVEL_DIR, b), downShare: a };
}

// ---------------------------------------------------------------- windows

/** Distance of a window (picture plane) from the observer's eye, sphere radii. */
export const WINDOW_DIST = 0.75;
/** Window extent on its plane, sphere radii: half width, height above and below the horizon. */
export const WINDOW_HALF_W = 0.23;
export const WINDOW_ABOVE = 0.37;
export const WINDOW_BELOW = 0.08;

/** A flat window facing the observer at one sunset azimuth. */
export interface SightWindow {
  /** Unit normal = direction from the eye to the window's centre (on the horizon). */
  n: Vec3;
  /** Unit vector to the right on the window, as seen from the eye. */
  right: Vec3;
}

export function windowAt(azDeg: number): SightWindow {
  const n = azimuthDir(azDeg);
  return { n, right: normalize(cross(n, [0, 0, 1])) };
}

/** 3D point of window coordinates (x right, y up; sphere radii). */
export function windowPoint(w: SightWindow, x: number, y: number): Vec3 {
  return add(scale(w.n, WINDOW_DIST), add(scale(w.right, x), [0, 0, y]));
}

/** Where the sight line from the eye towards direction `s` pierces the window plane, or null. */
export function onWindow(w: SightWindow, s: Vec3): [number, number] | null {
  const k = dot(s, w.n);
  if (k <= 1e-6) return null;
  const q = scale(s, WINDOW_DIST / k);
  return [dot(q, w.right), q[2]];
}

export function insideWindow([x, y]: readonly [number, number]): boolean {
  return Math.abs(x) <= WINDOW_HALF_W && y <= WINDOW_ABOVE && y >= -WINDOW_BELOW;
}

/** Hour angle before sunset at which the Suns start their run down to the horizon, degrees. */
export const RUN_SPAN_DEG = 32;

/** Hour angle of a Sun that has run `trace` (0…1) of the way down to its crossing. */
export function runHourAngleDeg(c: Crossing, trace: number): number {
  return c.hourAngleDeg - RUN_SPAN_DEG * (1 - clamp01(trace));
}

/**
 * The trace a sight line leaves on the window while the Sun runs from the
 * start of its run to `trace`: window coordinates of the path points that
 * fall inside the window.
 */
export function traceOnWindow(
  latDeg: number,
  declDeg: number,
  c: Crossing,
  w: SightWindow,
  trace: number,
  stepDeg = 0.5,
): [number, number][] {
  const out: [number, number][] = [];
  const end = runHourAngleDeg(c, trace);
  for (let H = runHourAngleDeg(c, 0); H <= end + 1e-9; H += stepDeg) {
    const q = onWindow(w, sunVector(latDeg, declDeg, H));
    if (q && insideWindow(q)) out.push(q);
  }
  const last = onWindow(w, sunVector(latDeg, declDeg, end));
  if (last && insideWindow(last)) out.push(last);
  return out;
}

/**
 * Direction (window coordinates, unit) from which the trace comes into the
 * crossing point, and its angle with the horizon line on the window, degrees.
 * The window faces the crossing, so this angle is the true crossing angle γ.
 */
export function windowAngle(c: Crossing, w: SightWindow): { from: [number, number]; deg: number } {
  // At the window's centre the projection's derivative is the tangent itself.
  const dx = dot(c.tPath, w.right);
  const dy = c.tPath[2];
  const len = Math.hypot(dx, dy);
  return {
    from: [-dx / len, -dy / len],
    deg: Math.atan2(Math.abs(dy), Math.abs(dx)) * DEG_PER_RAD,
  };
}

/** Points of the daily circle with declination δ at latitude φ, every `stepDeg` of hour angle. */
export function dailyCircle(latDeg: number, declDeg: number, stepDeg: number): Vec3[] {
  const pts: Vec3[] = [];
  for (let H = 0; H <= 360 + 1e-9; H += stepDeg) pts.push(sunVector(latDeg, declDeg, H));
  return pts;
}

/**
 * Runs of a polyline above and below the horizon; the segment that crosses
 * it belongs to the run it leaves (so the runs join without gaps).
 */
export function splitByHorizon(pts: readonly Vec3[]): { above: Vec3[][]; below: Vec3[][] } {
  const above: Vec3[][] = [];
  const below: Vec3[][] = [];
  let run: Vec3[] = [];
  let up: boolean | null = null;
  for (const q of pts) {
    const u = q[2] >= 0;
    if (up !== null && u !== up) {
      (up ? above : below).push([...run, q]);
      run = [];
    }
    run.push(q);
    up = u;
  }
  if (run.length) (up ? above : below).push(run);
  return { above, below };
}
