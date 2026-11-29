/**
 * "Look at the sunset point" view of the sky figure (task 0032). Pure
 * functions in the observer's frame (x = East, y = North, z = up, sphere
 * radius 1).
 *
 * The crossing angle γ lies in the plane that touches the celestial sphere at
 * the setting point p₀, spanned by the horizon tangent and the path tangent.
 * An orthographic camera shows that plane – and so γ – undistorted only when
 * it looks along p₀; from any other direction the plane is seen at a slant
 * and the angle on screen is foreshortened.
 */

import {
  cross,
  DEG_PER_RAD,
  dot,
  normalize,
  normDeg,
  scale,
  sunPathTangent,
  sunVector,
  type SunsetGeometry,
  type Vec3,
  wrapDeg180,
} from "../../lib/astro";
import type { Camera } from "./render/skyGeometry";
import type { Scene } from "./scene";
import type { SunsetState } from "./state";
import { add, zoomCamera } from "./zoomGeometry";

/** The setting point with the two directions that enclose γ there. */
export interface SetPoint {
  /** Unit vector to the setting point (on the horizon). */
  p0: Vec3;
  /** Unit tangent of the daily path, in the direction of motion (downwards). */
  tPath: Vec3;
  /** Unit horizon tangent pointing the same way along the horizon as the path. */
  tHorizon: Vec3;
}

/** Setting point of the path with declination δ at latitude φ (degrees); undefined without a sunset. */
export function setPoint(latDeg: number, declDeg: number, g: SunsetGeometry): SetPoint | undefined {
  if (g.state !== "ok") return undefined;
  const H0 = g.hourAngleSetDeg;
  const p0 = sunVector(latDeg, declDeg, H0);
  const tPath = sunPathTangent(latDeg, declDeg, H0);
  let tHorizon = normalize([-p0[1], p0[0], 0]);
  if (dot(tHorizon, tPath) < 0) tHorizon = scale(tHorizon, -1);
  return { p0, tPath, tHorizon };
}

/**
 * Camera (azimuth, elevation in degrees) that looks straight at the setting
 * point from the observer's eye: the camera sits opposite the setting
 * azimuth and looks out through the sphere centre towards it, so left and
 * right are as for someone facing the sunset (and as in the race view).
 */
export function faceCameraDeg(azSetDeg: number): { azDeg: number; elDeg: number } {
  return { azDeg: normDeg(azSetDeg + 180), elDeg: 0 };
}

/** Blend two cameras by `k` (0 = `from`, 1 = `to`), turning the short way round. */
export function blendCamera(
  from: { azDeg: number; elDeg: number },
  to: { azDeg: number; elDeg: number },
  k: number,
): { azDeg: number; elDeg: number } {
  const dAz = wrapDeg180(to.azDeg - from.azDeg);
  return { azDeg: from.azDeg + k * dAz, elDeg: from.elDeg + k * (to.elDeg - from.elDeg) };
}

/** Below this length (in sphere radii) a projected direction counts as a point. */
const EDGE_ON = 1e-9;

/**
 * Angle in degrees between the path and the horizon as drawn on screen by the
 * orthographic camera `cam` (0…180). Undefined when one of the two directions
 * points straight at the camera, so there is no angle to see.
 */
export function projectedAngleDeg(cam: Camera, tPath: Vec3, tHorizon: Vec3): number | undefined {
  const ax = dot(tPath, cam.r);
  const ay = dot(tPath, cam.u);
  const bx = dot(tHorizon, cam.r);
  const by = dot(tHorizon, cam.u);
  if (Math.hypot(ax, ay) < EDGE_ON || Math.hypot(bx, by) < EDGE_ON) return undefined;
  return Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by)) * DEG_PER_RAD;
}

/**
 * Corners of a square of half-size `half` centred on the setting point, in
 * the plane that touches the sphere there: two sides run along the horizon,
 * two at right angles to it. Seen face on it is a square; at a slant, a
 * parallelogram.
 */
export function tangentSquare(sp: SetPoint, half: number): [Vec3, Vec3, Vec3, Vec3] {
  const along = scale(sp.tHorizon, half);
  const across = scale(normalize(cross(sp.p0, sp.tHorizon)), half);
  const corner = (a: number, b: number): Vec3 => add(sp.p0, add(scale(along, a), scale(across, b)));
  return [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
}

/** On-screen angle within this many degrees of γ counts as "the true angle" (same value to 0.1°). */
export const TRUE_ANGLE_TOL_DEG = 0.05;

/** The path the face view looks at: the selected day's, or the equinox path when they coincide. */
export function facedPath(scene: Scene): { declDeg: number; g: SunsetGeometry } {
  return scene.showSel ? { declDeg: scene.declDeg, g: scene.sel } : { declDeg: 0, g: scene.eq };
}

/**
 * Camera of the sky figure (azimuth, elevation in degrees): the user's camera,
 * turned for the zoom (task 0031), then blended by `st.face` towards facing
 * the setting point. Without a sunset there is nothing to face.
 */
export function skyCameraDeg(st: SunsetState, scene: Scene): { azDeg: number; elDeg: number } {
  const user = zoomCamera(st.camAzDeg, st.camElDeg, st.zoom);
  const { g } = facedPath(scene);
  if (st.face <= 0 || g.state !== "ok") return user;
  return blendCamera(user, faceCameraDeg(g.azSetDeg), st.face);
}
