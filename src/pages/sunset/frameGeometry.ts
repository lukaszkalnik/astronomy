/**
 * Frame of reference of the Earth view (task 0033). The sky figure is drawn
 * in the observer's frame: the Earth stands still and the sunlight turns
 * round it. In the Sun's frame the sunlight keeps its direction and the
 * Earth turns about its axis, carrying the observer and their sky.
 *
 * Turning the whole scene by Q about the Earth's axis (through the Earth's
 * centre) in front of a fixed camera is the same as turning the camera by
 * Q⁻¹: so the Sun frame is just another orthographic camera, and every part
 * of the figure (occlusion, night side, labels) works unchanged.
 * Pure functions; x = East, y = North, z = up, sphere radius 1.
 */

import {
  cross,
  DEG_PER_RAD,
  dot,
  normalize,
  RAD_PER_DEG,
  scale,
  sunVector,
  wrapDeg180,
  type Vec3,
} from "../../lib/astro";
import type { Camera } from "./render/skyGeometry";
import { add, EARTH_CENTRE, smoothstep, type ZoomView } from "./zoomGeometry";

/** Hour angle at which both frames show the same picture: local noon. */
const SAME_PICTURE_HOUR_DEG = 0;
/**
 * View of the whole circle the observer travels in the Sun frame: centred on
 * the Earth, half-size in sphere radii (Earth radius 2 + sky bubble 1, with
 * a margin).
 */
const SUN_FRAME_VIEW: ZoomView = { viewRadius: 3.2, target: EARTH_CENTRE };

/** Earth's axis (= celestial axis) in the observer's frame at latitude φ, degrees. */
export function earthAxis(latDeg: number): Vec3 {
  const phi = latDeg * RAD_PER_DEG;
  return [0, Math.cos(phi), Math.sin(phi)];
}

/** Turn `v` by `angleDeg` about the unit vector `axis` (right-hand rule; Rodrigues' formula). */
export function rotateAbout(axis: Vec3, angleDeg: number, v: Vec3): Vec3 {
  const a = angleDeg * RAD_PER_DEG;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return add(add(scale(v, c), scale(cross(axis, v), s)), scale(axis, dot(axis, v) * (1 - c)));
}

/**
 * How much of the Sun frame is shown: `frame` (0 = Earth, 1 = Sun, in
 * between while switching) times the zoom-out, so "Your sky" (zoom 1) is
 * always the observer's view.
 */
export function sunFrameWeight(frame: number, zoom: number): number {
  return frame * (1 - smoothstep(0, 1, zoom));
}

/**
 * Angle (degrees) by which the scene turns about the Earth's axis at weight
 * `w`, so that at w = 1 the Sun stays where it stands at local noon. The
 * Sun moves westwards, i.e. by −H about the north celestial pole; turning
 * the scene by +H undoes that. The angle runs −180…180° (a blend between
 * the frames jumps once a day, at local midnight).
 */
export function sunFrameTurnDeg(w: number, hourAngleDeg: number): number {
  return w * wrapDeg180(hourAngleDeg - SAME_PICTURE_HOUR_DEG);
}

/** Default and largest tilt of the Sun-frame camera, degrees (task 0034). */
export const SUN_TILT_DEFAULT_DEG = 20;
export const SUN_TILT_MAX_DEG = 70;

/**
 * Camera of the Sun frame at local noon (task 0034): the sunlight runs
 * horizontally from left to right on screen (right = away from the Sun) and
 * the Earth's axis points up as far as it can – the textbook picture, with
 * the axis leaning towards or away from the Sun by δ. `tiltDeg` turns the
 * camera about the sunlight line, so the rays stay horizontal: positive
 * looks from the north side, 0 straight across (the circle of latitude is
 * then seen edge-on). `framedCamera()` turns it with the Earth for other
 * hour angles.
 */
export function sunFrameCamera(latDeg: number, declDeg: number, tiltDeg: number): Camera {
  const r = scale(sunVector(latDeg, declDeg, 0), -1);
  const axis = earthAxis(latDeg);
  const u0 = normalize(add(axis, scale(r, -dot(axis, r))));
  const f0 = cross(u0, r);
  // Turning about r: the camera position (−f) moves towards +u0 for tiltDeg > 0.
  return { r, u: rotateAbout(r, -tiltDeg, u0), f: rotateAbout(r, -tiltDeg, f0) };
}

/**
 * Camera between `a` (k = 0) and `b` (k = 1): `a` turned by the fraction k
 * of the single rotation that takes it to `b` (via the rotation's
 * quaternion, Shepperd's method, so a half turn is handled too).
 */
export function blendCameras(a: Camera, b: Camera, k: number): Camera {
  if (k <= 0) return a;
  if (k >= 1) return b;
  // M = Σ b_i a_iᵀ maps a's basis onto b's.
  const m = (i: number, j: number): number =>
    (b.r[i] ?? 0) * (a.r[j] ?? 0) + (b.u[i] ?? 0) * (a.u[j] ?? 0) + (b.f[i] ?? 0) * (a.f[j] ?? 0);
  const trace = m(0, 0) + m(1, 1) + m(2, 2);
  let q: [number, number, number, number]; // w, x, y, z (unnormalised)
  if (trace > 0) {
    q = [1 + trace, m(2, 1) - m(1, 2), m(0, 2) - m(2, 0), m(1, 0) - m(0, 1)];
  } else if (m(0, 0) >= m(1, 1) && m(0, 0) >= m(2, 2)) {
    q = [m(2, 1) - m(1, 2), 1 + m(0, 0) - m(1, 1) - m(2, 2), m(0, 1) + m(1, 0), m(0, 2) + m(2, 0)];
  } else if (m(1, 1) >= m(2, 2)) {
    q = [m(0, 2) - m(2, 0), m(0, 1) + m(1, 0), 1 + m(1, 1) - m(0, 0) - m(2, 2), m(1, 2) + m(2, 1)];
  } else {
    q = [m(1, 0) - m(0, 1), m(0, 2) + m(2, 0), m(1, 2) + m(2, 1), 1 + m(2, 2) - m(0, 0) - m(1, 1)];
  }
  if (q[0] < 0) q = [-q[0], -q[1], -q[2], -q[3]];
  const vecLen = Math.hypot(q[1], q[2], q[3]);
  if (vecLen < 1e-12) return a;
  const angleDeg = 2 * Math.atan2(vecLen, q[0]) * DEG_PER_RAD;
  const axis: Vec3 = [q[1] / vecLen, q[2] / vecLen, q[3] / vecLen];
  const turn = (v: Vec3): Vec3 => rotateAbout(axis, k * angleDeg, v);
  return { r: turn(a.r), u: turn(a.u), f: turn(a.f) };
}

/** View at weight `w`: from the zoom's view towards the whole Earth with the observer's circle. */
export function framedView(view: ZoomView, w: number): ZoomView {
  if (w <= 0) return view;
  const lerp = (a: number, b: number): number => a + (b - a) * w;
  return {
    viewRadius: Math.exp(lerp(Math.log(view.viewRadius), Math.log(SUN_FRAME_VIEW.viewRadius))),
    target: [
      lerp(view.target[0], SUN_FRAME_VIEW.target[0]),
      lerp(view.target[1], SUN_FRAME_VIEW.target[1]),
      lerp(view.target[2], SUN_FRAME_VIEW.target[2]),
    ],
  };
}

/** Camera plus the screen offsets of the projection P(v) = K · (v·r − ox, v·u − oy). */
export interface FramedCamera {
  cam: Camera;
  ox: number;
  oy: number;
}

/**
 * The camera `cam` looking at `target`, with the scene turned by `turnDeg`
 * about `axis` through the Earth's centre C: P(v) = K · (Q(v − C) + C − T)·r,
 * which is (v − C)·Qᵀr + (C − T)·r – a camera with the basis turned by −turnDeg.
 */
export function framedCamera(cam: Camera, target: Vec3, axis: Vec3, turnDeg: number): FramedCamera {
  if (turnDeg === 0) return { cam, ox: dot(target, cam.r), oy: dot(target, cam.u) };
  const back = (v: Vec3): Vec3 => rotateAbout(axis, -turnDeg, v);
  const turned: Camera = { f: back(cam.f), r: back(cam.r), u: back(cam.u) };
  const fromTarget = add(EARTH_CENTRE, scale(target, -1));
  return {
    cam: turned,
    ox: dot(EARTH_CENTRE, turned.r) - dot(fromTarget, cam.r),
    oy: dot(EARTH_CENTRE, turned.u) - dot(fromTarget, cam.u),
  };
}

/**
 * True when the observer (at the origin) is on the half of the Earth turned
 * away from the camera, so the globe covers their sky where both overlap.
 */
export function behindEarth(cam: Camera): boolean {
  return dot(scale(EARTH_CENTRE, -1), cam.f) > 0;
}
