/**
 * Camera of the "one slope, two paths" figure (task 0049): pure functions in
 * the observer's frame (x = East, y = North, z = up, sphere radius 1). One
 * control value 0…1 runs through the stages; the pose for it, the projection
 * with a near plane and the outline of the sphere live here.
 */

import {
  add,
  cross,
  DEG_PER_RAD,
  dot,
  normalize,
  RAD_PER_DEG,
  scale,
  sub,
  type Vec3,
} from "../../lib/astro";
import { azimuthDir, clamp01, smoothstep } from "./slopeGeometry";

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/**
 * Camera of the figure. Screen offsets from the figure's centre are
 * `scalePx · (x, y) / (1 + invDist · z)` with (x, y, z) the point relative to
 * `focus` along `r`, `u`, `f`: `invDist` = 1 / (distance eye → focus), 0 is
 * an orthographic view from infinitely far away.
 */
export interface Pose {
  focus: Vec3;
  f: Vec3;
  r: Vec3;
  u: Vec3;
  invDist: number;
  /** CSS pixels per sphere radius at the focus distance. */
  scalePx: number;
}

/** Points closer to the eye than this (sphere radii) are clipped. */
export const NEAR = 0.03;

/**
 * Stages of the camera control (0…1, task 0053): the side view only at 0,
 * then the fly-in (camera progress close to linear in the control, so every
 * step of the slider moves the picture), the windows fading in over the end
 * of the flight, and the Suns running down to the horizon.
 */
export const FLY_END = 0.7;
export const WINDOWS_START = 0.58;
export const TRACE_START = FLY_END;
/** The side view's tilt mark fades over the first steps of the control. */
const SIDE_FADE_END = 0.08;

/** Blend weights of the figure's parts for a control value `view` (0…1). */
export interface StageWeights {
  /** Progress of the fly-in, 0 (side view) … 1 (observer view). */
  fly: number;
  /** Tilt mark of the side view. */
  side: number;
  /** Faint discs of the daily-circle planes (seen only at a slant). */
  discs: number;
  /** Windows, sight lines and traces. */
  windows: number;
  /** How far the Suns have run down to the horizon, 0…1. */
  trace: number;
}

/**
 * Gentle ease: half linear, half smoothstep. Its slope is 0.5 at both ends
 * and 1.25 in the middle, so the motion starts and stops softly but never
 * stands still (a plain smoothstep is flat at its ends – the dead zone of
 * task 0053).
 */
export function gentleEase(x: number): number {
  const t = clamp01(x);
  return 0.5 * t + 0.5 * t * t * (3 - 2 * t);
}

export function stageWeights(view: number): StageWeights {
  const fly = gentleEase(view / FLY_END);
  return {
    fly,
    side: 1 - smoothstep(0, SIDE_FADE_END, view),
    discs: smoothstep(0, 0.25, fly) * (1 - smoothstep(0.55, 0.85, fly)),
    windows: clamp01((view - WINDOWS_START) / (TRACE_START - WINDOWS_START)),
    trace: clamp01((view - TRACE_START) / (1 - TRACE_START)),
  };
}

/** The three stages named in the control's value text. */
export type StageName = "side" | "fly" | "observer";

export function stageName(view: number): StageName {
  if (view <= 0) return "side";
  if (view < FLY_END) return "fly";
  return "observer";
}

/** Final pose: the eye this far behind and above the observer (sphere radii). */
const EYE_BACK = 0.5;
const EYE_UP = 0.3;
/** … looking at a point this far ahead of the observer, slightly down. */
const LOOK_AHEAD = 0.55;
const LOOK_UP = 0.05;
/** Mid-flight swing (task 0049): the camera turns and rises, so the planes are seen at a slant. */
const SWING_YAW_DEG = 32;
const SWING_PITCH_DEG = 24;
/**
 * Half the field of view across the figure's width at the end, degrees: at
 * least the minimum, wider when the two crossings lie far apart.
 */
const FINAL_HALF_FOV_MIN_DEG = 34;
const FINAL_HALF_FOV_MARGIN_DEG = 20;
const FINAL_HALF_FOV_MAX_DEG = 60;

/** Azimuth the observer view faces: between the two crossing points (West without one). */
export function lookAzDeg(azimuthsDeg: readonly number[]): number {
  if (!azimuthsDeg.length) return 270;
  return azimuthsDeg.reduce((s, a) => s + a, 0) / azimuthsDeg.length;
}

/** Half the angle between the crossings (degrees), what the end view must show beside its centre. */
export function spreadDeg(azimuthsDeg: readonly number[]): number {
  if (!azimuthsDeg.length) return 0;
  return (Math.max(...azimuthsDeg) - Math.min(...azimuthsDeg)) / 2;
}

/**
 * Camera for the fly-in progress `fly` (0…1). At 0 an orthographic view
 * from the east along the east–west line (looking west), `sideScalePx`
 * pixels per sphere radius; at 1 the eye stands just behind the observer,
 * looking towards `lookAz` with a field of view that fits `halfWidthPx` and
 * shows the windows up to `spread` degrees either side of the centre.
 * The perspective grows smoothly (1/distance runs linearly from 0).
 */
export function poseAt(
  fly: number,
  lookAz: number,
  spread: number,
  sideScalePx: number,
  halfWidthPx: number,
): Pose {
  const back = azimuthDir(lookAz);
  const focusEnd = add(scale(back, LOOK_AHEAD), [0, 0, LOOK_UP]);
  const distEnd = Math.hypot(EYE_BACK + LOOK_AHEAD, EYE_UP - LOOK_UP);
  const pitchEnd = Math.atan2(LOOK_UP - EYE_UP, EYE_BACK + LOOK_AHEAD) * DEG_PER_RAD;
  const t = clamp01(fly);
  const swing = Math.sin(Math.PI * t);
  const yaw = (lerp(270, lookAz, t) + SWING_YAW_DEG * swing) * RAD_PER_DEG;
  const pitch = (lerp(0, pitchEnd, t) - SWING_PITCH_DEG * swing) * RAD_PER_DEG;
  const f: Vec3 = [
    Math.cos(pitch) * Math.sin(yaw),
    Math.cos(pitch) * Math.cos(yaw),
    Math.sin(pitch),
  ];
  const r = normalize(cross(f, [0, 0, 1]));
  const u = cross(r, f);
  const invDist = t / distEnd;
  const halfFov = Math.min(
    FINAL_HALF_FOV_MAX_DEG,
    Math.max(FINAL_HALF_FOV_MIN_DEG, spread * 0.75 + FINAL_HALF_FOV_MARGIN_DEG),
  );
  const scaleEnd = halfWidthPx / (distEnd * Math.tan(halfFov * RAD_PER_DEG));
  // The focus point slides from the centre to ahead of the observer; at the
  // end the eye is EYE_BACK behind and EYE_UP above the observer.
  return {
    focus: lerpVec([0, 0, 0], focusEnd, t),
    f,
    r,
    u,
    invDist,
    scalePx: lerp(sideScalePx, scaleEnd, t),
  };
}

/** Eye position of a perspective pose, or undefined for an orthographic one. */
export function eyeOf(p: Pose): Vec3 | undefined {
  return p.invDist > 0 ? sub(p.focus, scale(p.f, 1 / p.invDist)) : undefined;
}

/** Denominator of the projection; > invDist · NEAR means in front of the near plane. */
function den(p: Pose, v: Vec3): number {
  return 1 + p.invDist * dot(sub(v, p.focus), p.f);
}

export function inFront(p: Pose, v: Vec3): boolean {
  return den(p, v) > p.invDist * NEAR;
}

/** Screen offset (x right, y down, CSS px) from the figure's centre, or null behind the eye. */
export function project(p: Pose, v: Vec3): [number, number] | null {
  const d = den(p, v);
  if (!(d > p.invDist * NEAR)) return null;
  const rel = sub(v, p.focus);
  return [(p.scalePx * dot(rel, p.r)) / d, (-p.scalePx * dot(rel, p.u)) / d];
}

/**
 * Runs of a 3D polyline that lie in front of the near plane; segments that
 * cross it are cut there (lines behind the camera are not drawn).
 */
export function frontRuns(p: Pose, pts: readonly Vec3[]): Vec3[][] {
  const lim = p.invDist * NEAR;
  const runs: Vec3[][] = [];
  let run: Vec3[] = [];
  for (let i = 0; i < pts.length; i++) {
    const b = pts[i];
    if (!b) continue;
    const db = den(p, b) - lim;
    const a = pts[i - 1];
    if (a) {
      const da = den(p, a) - lim;
      if (da > 0 !== db > 0) run.push(lerpVec(a, b, da / (da - db)));
    }
    if (db > 0) {
      run.push(b);
    } else if (run.length) {
      runs.push(run);
      run = [];
    }
  }
  if (run.length) runs.push(run);
  return runs.filter((r) => r.length > 1);
}

/**
 * Silhouette of the celestial sphere for a camera outside it: the circle of
 * points where sight lines graze the sphere. Undefined when the eye is
 * inside. Orthographic: the great circle across the line of sight.
 */
export function silhouette(p: Pose, steps = 96): Vec3[] | undefined {
  const eye = eyeOf(p);
  let n: Vec3;
  let c: number;
  if (!eye) {
    n = scale(p.f, -1);
    c = 0;
  } else {
    const L = Math.hypot(...eye);
    if (L <= 1) return undefined;
    n = scale(eye, 1 / L);
    c = 1 / L;
  }
  const rho = Math.sqrt(1 - c * c);
  const a = normalize(Math.abs(n[2]) < 0.9 ? cross(n, [0, 0, 1]) : cross(n, [1, 0, 0]));
  const b = cross(n, a);
  const out: Vec3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * 2 * Math.PI;
    out.push(add(scale(n, c), add(scale(a, rho * Math.cos(t)), scale(b, rho * Math.sin(t)))));
  }
  return out;
}

/** Distance of the eye from the observer (sphere radii); Infinity for an orthographic view. */
export function eyeDistance(p: Pose): number {
  const eye = eyeOf(p);
  return eye ? Math.hypot(...eye) : Infinity;
}
