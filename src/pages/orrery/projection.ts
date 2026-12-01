/**
 * The projection of the 3D model's views (task 0040): how a direction from
 * the camera lands on the screen. In space and on the way down it is the
 * ordinary perspective (gnomonic) projection of a camera, which can never show
 * 180°. On the ground it blends into the stereographic projection (the
 * planetarium standard: circles stay round, so the Sun and the Moon stay
 * discs), which shows the whole horizon from east through south to west.
 *
 * One family covers both: a direction at the angle θ from the view's centre
 * lies at the distance
 *
 *   r(θ) = (1 + p) · sin θ / (cos θ + p)
 *
 * from the centre of the screen (the projection from a point p behind the
 * centre of a unit sphere): p = 0 is the perspective projection (r = tan θ),
 * p = 1 the stereographic one (r = 2 tan(θ/2)). r ≈ θ near the centre for
 * every p, so the scale there does not jump while p changes. The renderer's
 * vertex shader (render/sky.ts) uses the same formula. Pure, unit-tested.
 */
import { cross, DEG_PER_RAD, dot, length, RAD_PER_DEG, type Vec3 } from "../../lib/astro";

/** A camera orientation with its projection. */
export interface ProjectionPose {
  /** Unit vector the camera looks along. */
  forward: Vec3;
  /** Unit vector up on screen (perpendicular to `forward`). */
  up: Vec3;
  /** Field of view from the bottom to the top edge through the centre, deg. */
  fovDeg: number;
  /** 0 = perspective … 1 = stereographic; missing = perspective. */
  stereo?: number;
}

/** Where a direction appears on screen: x from the left, y from the top, both 0 … 1 inside the view. */
export interface ScreenPoint {
  x: number;
  y: number;
}

/**
 * Directions with cos θ + p below this are not drawn (the projection runs off
 * to infinity at cos θ = −p); the shader culls the same ones.
 */
export const PROJECTION_EDGE = 0.02;

/**
 * On the ground, the projection is perspective up to `STEREO_FROM_DEG` across
 * the figure and stereographic from `STEREO_FULL_DEG` (blended in between):
 * zoomed in, the two hardly differ, and the perspective draws the long
 * straight edges of the sky's meshes exactly.
 */
export const STEREO_FROM_DEG = 30;
export const STEREO_FULL_DEG = 100;

const smooth = (x: number): number => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/** The projection's blend (0 … 1) on the ground for a field of view `hFovDeg` across the figure. */
export function stereoForFov(hFovDeg: number): number {
  return smooth((hFovDeg - STEREO_FROM_DEG) / (STEREO_FULL_DEG - STEREO_FROM_DEG));
}

/** Distance from the screen's centre (in units of the centre's scale, rad) of a direction θ (rad) off the centre. */
export function radialDistance(thetaRad: number, stereo: number): number {
  return ((1 + stereo) * Math.sin(thetaRad)) / (Math.cos(thetaRad) + stereo);
}

/** The angle off the centre (rad) at the distance `r` (inverse of `radialDistance`, r ≥ 0). */
export function angleAtDistance(r: number, stereo: number): number {
  // k (cos θ + p) = sin θ with k = r / (1 + p)  ⇒  √(1 + k²) · sin(θ − atan k) = k p.
  const k = r / (1 + stereo);
  return Math.atan(k) + Math.asin(Math.min(1, (k * stereo) / Math.hypot(1, k)));
}

/** dr/dθ at θ: how much larger than at the centre a small disc there is drawn. */
export function radialScale(thetaRad: number, stereo: number): number {
  const c = Math.cos(thetaRad);
  return ((1 + stereo) * (1 + stereo * c)) / (c + stereo) ** 2;
}

/** Field of view from the bottom to the top edge (deg) for `hFovDeg` across a view of `aspect` (width / height). */
export function verticalFovDeg(hFovDeg: number, aspect: number, stereo: number): number {
  const rH = radialDistance((hFovDeg / 2) * RAD_PER_DEG, stereo);
  return 2 * angleAtDistance(rH / aspect, stereo) * DEG_PER_RAD;
}

/** Field of view across (deg) for `vFovDeg` from the bottom to the top of a view of `aspect`. */
export function horizontalFovDeg(vFovDeg: number, aspect: number, stereo: number): number {
  const rV = radialDistance((vFovDeg / 2) * RAD_PER_DEG, stereo);
  return 2 * angleAtDistance(rV * aspect, stereo) * DEG_PER_RAD;
}

/** Distance of the top edge from the centre (units of `radialDistance`). */
function halfHeight(pose: ProjectionPose): number {
  return radialDistance((pose.fovDeg / 2) * RAD_PER_DEG, pose.stereo ?? 0);
}

/**
 * The screen position of the direction `d` (from the camera, any length) for
 * a pose and a view of `aspect` (width / height), or null when it is not
 * drawn (behind a perspective camera, near the stereographic's far point).
 */
export function project(pose: ProjectionPose, d: Vec3, aspect: number): ScreenPoint | null {
  const p = pose.stereo ?? 0;
  const n = length(d);
  if (!(n > 0)) return null;
  const right = cross(pose.forward, pose.up);
  const x = dot(d, right) / n;
  const y = dot(d, pose.up) / n;
  const c = dot(d, pose.forward) / n;
  if (!(c + p > PROJECTION_EDGE)) return null;
  const s = Math.hypot(x, y);
  const k = s > 0 ? ((1 + p) / (c + p)) * (1 / halfHeight(pose)) : 0;
  return { x: (1 + (x * k) / aspect) / 2, y: (1 - y * k) / 2 };
}

/** Angle (rad) of the direction `d` off the view's centre. */
export function angleOffCentre(pose: ProjectionPose, d: Vec3): number {
  const n = length(d);
  return n > 0 ? Math.acos(Math.max(-1, Math.min(1, dot(d, pose.forward) / n))) : 0;
}

/** Screen pixels per radian at the centre of a view `hPx` high. */
export function pxPerRadAtCentre(pose: ProjectionPose, hPx: number): number {
  return hPx / 2 / halfHeight(pose);
}

/**
 * Radius on screen (px) of a disc of angular radius `radiusRad` in the
 * direction `d`, for a view `hPx` high (grows off the centre of a wide view).
 */
export function discRadiusPx(
  pose: ProjectionPose,
  d: Vec3,
  radiusRad: number,
  hPx: number,
): number {
  const p = pose.stereo ?? 0;
  const theta = angleOffCentre(pose, d);
  const scale = Math.min(radialScale(theta, p), 1 / PROJECTION_EDGE);
  return radiusRad * scale * pxPerRadAtCentre(pose, hPx);
}
