/**
 * Camera pose of the 3D model (task 0029): where the camera is, which way
 * it looks and which way is up on screen, in the world frame (heliocentric
 * ecliptic, AU, z-up; frame.ts) – for the orbit camera (task 0028) and for
 * the descent to the observer. The descent swings the camera round the Earth
 * until it is above the observer, lowers it, and turns it from looking at the
 * Earth to looking along the horizon; near the end the surface scene (ground,
 * sky, horizon – render/sky.ts) fades in over the space scene. Pure,
 * unit-tested; the renderer only copies the pose into three.js.
 */
import {
  add,
  AU_KM,
  cross,
  DEG_PER_RAD,
  dot,
  length,
  normalize,
  RAD_PER_DEG,
  scale,
  sub,
  type ObserverFrame,
  type Vec3,
} from "../../lib/astro";
import { cameraOffsetWorld, cameraTargetAu, FOV_DEG, MIN_DISTANCE_AU, smoothstep } from "./camera";
import { EARTH_RADIUS_AU } from "./scale";
import type { SurfaceLook, ViewState } from "./view";

export interface CameraPose {
  /** Camera position, world frame, AU. */
  positionAu: Vec3;
  /** Unit vector the camera looks along. */
  forward: Vec3;
  /** Unit vector pointing up on screen (perpendicular to `forward`). */
  up: Vec3;
  /** Vertical field of view, deg. */
  fovDeg: number;
  /** Height of the camera above the Earth's surface (true radius), AU – for the near clipping plane. */
  altitudeAu: number;
  /** Opacity of the surface scene (ground, sky) over the space scene: 0 … 1. */
  skyFade: number;
  /**
   * How far the surface scene's horizon lies below the level (deg, ≥ 0): on
   * the way down it matches the Earth's limb seen from the camera's height
   * (`horizonDipDeg`), so the two scenes meet while one fades into the other;
   * then it rises to 0 for the landing (task 0036).
   */
  horizonDipDeg: number;
}

/**
 * The descent's schedule (fractions of `descent`): the camera swings to the
 * observer's zenith until `SWING_END`, tilts from looking down to looking
 * along the horizon between `TILT_START` and `TILT_END` (early, so the
 * Earth's limb and space show while it comes down, rather than a close-up of
 * the map), and the surface scene fades in between `FADE_START` and
 * `FADE_END`. Its horizon first lies as low as the Earth's limb seen from the
 * camera, and rises to the level from `FADE_END` on (the "landing", task 0036:
 * the space scene is hidden by then, so the two horizons never show apart).
 */
export const SWING_END = 0.5;
export const TILT_START = 0.2;
export const TILT_END = 0.9;
export const FADE_START = 0.75;
export const FADE_END = 0.92;
/**
 * Height above the ground where the descent of the space scene ends (AU,
 * 10 km). The finer sphere used on the way down (render/bodies.ts, task
 * 0036) lies < 0.5 km inside the true one; by then the surface scene, which
 * shows directions only, covers the space scene.
 */
export const DESCENT_END_ALTITUDE_AU = 10 / AU_KM;

/**
 * Dip of the horizon (deg) seen from `altitudeAu` above a sphere of the
 * Earth's radius: the limb lies acos(R / (R + h)) below the level (no refraction).
 */
export function horizonDipDeg(altitudeAu: number): number {
  if (!(altitudeAu > 0)) return 0;
  return Math.acos(EARTH_RADIUS_AU / (EARTH_RADIUS_AU + altitudeAu)) * DEG_PER_RAD;
}

/** Unit vector at (`azDeg` from North clockwise, `altDeg`) in an observer's frame (world frame). */
export function horizontalDirection(frame: ObserverFrame, azDeg: number, altDeg: number): Vec3 {
  const az = azDeg * RAD_PER_DEG;
  const alt = altDeg * RAD_PER_DEG;
  const h = add(scale(frame.north, Math.cos(az)), scale(frame.east, Math.sin(az)));
  return add(scale(h, Math.cos(alt)), scale(frame.up, Math.sin(alt)));
}

/** The look's direction and its screen-up (the direction 90° higher at the same azimuth). */
function lookFrame(frame: ObserverFrame, look: SurfaceLook): { forward: Vec3; up: Vec3 } {
  return {
    forward: horizontalDirection(frame, look.lookAzDeg, look.lookAltDeg),
    up: horizontalDirection(frame, look.lookAzDeg, look.lookAltDeg + 90),
  };
}

/** `v` turned by `angleRad` about the unit vector `axis` (Rodrigues). */
export function rotateAbout(v: Vec3, axis: Vec3, angleRad: number): Vec3 {
  const c = Math.cos(angleRad);
  const s = Math.sin(angleRad);
  return add(add(scale(v, c), scale(cross(axis, v), s)), scale(axis, dot(axis, v) * (1 - c)));
}

type Quat = readonly [number, number, number, number];

/** Rotation (quaternion x, y, z, w) taking the camera axes (−z forward, +y up) to `forward` / `up`. */
function quatFromFrame(forward: Vec3, up: Vec3): Quat {
  const [m00, m10, m20] = normalize(cross(forward, up)); // right (x)
  const [m01, m11, m21] = up;
  const [m02, m12, m22] = scale(forward, -1); // back (z)
  const trace = m00 + m11 + m22;
  // Shepperd's method: the largest diagonal element keeps the square root well away from 0.
  if (trace > 0) {
    const s = 0.5 / Math.sqrt(trace + 1);
    return [(m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s];
  }
  if (m00 > m11 && m00 > m22) {
    const s = 2 * Math.sqrt(1 + m00 - m11 - m22);
    return [0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s];
  }
  if (m11 > m22) {
    const s = 2 * Math.sqrt(1 + m11 - m00 - m22);
    return [(m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s];
  }
  const s = 2 * Math.sqrt(1 + m22 - m00 - m11);
  return [(m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s];
}

function quatRotate([x, y, z, w]: Quat, v: Vec3): Vec3 {
  const q: Vec3 = [x, y, z];
  const t = scale(cross(q, v), 2);
  return add(add(v, scale(t, w)), cross(q, t));
}

/** Spherical interpolation of two rotations, the short way round. */
function slerpQuat(a: Quat, b: Quat, t: number): Quat {
  let cos = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const sign = cos < 0 ? -1 : 1;
  cos *= sign;
  let ka = 1 - t;
  let kb = t * sign;
  if (cos < 0.9999) {
    const theta = Math.acos(cos);
    const sin = Math.sin(theta);
    ka = Math.sin((1 - t) * theta) / sin;
    kb = (Math.sin(t * theta) / sin) * sign;
  }
  const q = a.map((ai, i) => ai * ka + (b[i] ?? 0) * kb);
  const n = Math.hypot(...q);
  return [q[0]! / n, q[1]! / n, q[2]! / n, q[3]! / n];
}

/**
 * Orientation between two camera frames (`t` = 0 → `a`, 1 → `b`), turning
 * the short way round as one rotation, so `up` never flips.
 */
export function blendFrames(
  a: { forward: Vec3; up: Vec3 },
  b: { forward: Vec3; up: Vec3 },
  t: number,
): { forward: Vec3; up: Vec3 } {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const q = slerpQuat(quatFromFrame(a.forward, a.up), quatFromFrame(b.forward, b.up), t);
  return { forward: quatRotate(q, [0, 0, -1]), up: quatRotate(q, [0, 1, 0]) };
}

/** Screen-up of the orbit camera: towards the ecliptic north, perpendicular to the view. */
function orbitUp(azimuthDeg: number, elevationDeg: number): Vec3 {
  const az = azimuthDeg * RAD_PER_DEG;
  const el = elevationDeg * RAD_PER_DEG;
  return [-Math.sin(el) * Math.cos(az), -Math.sin(el) * Math.sin(az), Math.cos(el)];
}

/**
 * The camera pose for the view `v` with the Earth's centre at `earthAu` and
 * the observer's frame `frame` (observerFrame of the chosen place at the same time).
 */
export function viewPose(v: ViewState, earthAu: Vec3, frame: ObserverFrame): CameraPose {
  const offset = cameraOffsetWorld(v.orbit);
  const dir0 = normalize(offset);
  const up0 = orbitUp(v.orbit.azimuthDeg, v.orbit.elevationDeg);
  if (!(v.descent > 0)) {
    const positionAu = add(cameraTargetAu(v.orbit.distance, earthAu), offset);
    const altitudeAu = length(sub(positionAu, earthAu)) - EARTH_RADIUS_AU;
    return {
      positionAu,
      forward: scale(dir0, -1),
      up: up0,
      fovDeg: FOV_DEG,
      altitudeAu,
      skyFade: 0,
      horizonDipDeg: horizonDipDeg(altitudeAu),
    };
  }
  const d = Math.min(v.descent, 1);
  // Swing round the Earth's centre to the zenith, carrying the screen-up along.
  const zenith = frame.up;
  const angle = Math.acos(Math.max(-1, Math.min(1, dot(dir0, zenith))));
  const c = cross(dir0, zenith);
  const axis = length(c) > 1e-9 ? normalize(c) : up0;
  const swing = smoothstep(d / SWING_END) * angle;
  const dir = rotateAbout(dir0, axis, swing);
  const swungUp = rotateAbout(up0, axis, swing);
  // Lower the camera evenly in log height, from the closest orbit to 10 km.
  const startAltitudeAu = MIN_DISTANCE_AU - EARTH_RADIUS_AU;
  const altitudeAu = startAltitudeAu * (DESCENT_END_ALTITUDE_AU / startAltitudeAu) ** d;
  // Turn from looking down at the Earth to the observer's look.
  const tilt = smoothstep((d - TILT_START) / (TILT_END - TILT_START));
  const { forward, up } = blendFrames(
    { forward: scale(dir, -1), up: swungUp },
    lookFrame(frame, v.look),
    tilt,
  );
  return {
    positionAu: add(earthAu, scale(dir, EARTH_RADIUS_AU + altitudeAu)),
    forward,
    up,
    fovDeg: FOV_DEG + (v.look.fovDeg - FOV_DEG) * tilt,
    altitudeAu,
    skyFade: smoothstep((d - FADE_START) / (FADE_END - FADE_START)),
    horizonDipDeg: horizonDipDeg(altitudeAu) * (1 - smoothstep((d - FADE_END) / (1 - FADE_END))),
  };
}

/** Where a direction appears on screen: x from the left, y from the top, both 0 … 1 inside the view. */
export interface ScreenPoint {
  x: number;
  y: number;
}

/**
 * The screen position of the direction `d` (from the camera, any length)
 * for a pose and a view of `aspect` (width / height), or null when it lies
 * behind the camera.
 */
export function projectDirection(
  pose: { forward: Vec3; up: Vec3; fovDeg: number },
  d: Vec3,
  aspect: number,
): ScreenPoint | null {
  const z = dot(d, pose.forward);
  if (!(z > 0)) return null;
  const right = cross(pose.forward, pose.up);
  const tanHalf = Math.tan((pose.fovDeg / 2) * RAD_PER_DEG);
  const ndcX = dot(d, right) / (z * tanHalf * aspect);
  const ndcY = dot(d, pose.up) / (z * tanHalf);
  return { x: (ndcX + 1) / 2, y: (1 - ndcY) / 2 };
}

/** Angle between two directions, deg. */
export function angleBetweenDeg(a: Vec3, b: Vec3): number {
  const c = dot(normalize(a), normalize(b));
  return Math.acos(Math.max(-1, Math.min(1, c))) * DEG_PER_RAD;
}
