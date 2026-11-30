/**
 * Orbit camera of the 3D model (task 0028; shared design decision 5 in task
 * 0025): the camera circles a target at a distance, azimuth and elevation
 * (world frame: heliocentric ecliptic, AU, z-up). The target is derived from
 * the distance alone – the Sun far out, the Earth close in, slid smoothly in
 * between – so zooming in hands the view over from the Sun to the Earth
 * without a jump. three.js `OrbitControls` only turns mouse / touch input
 * into changes of this state (render/cameraRig.ts); limits, hand-over,
 * keyboard steps, presets and their animation are here, pure and unit-tested.
 */
import {
  add,
  DEG_PER_RAD,
  length,
  RAD_PER_DEG,
  scale,
  wrapDeg180,
  type Vec3,
} from "../../lib/astro";
import { SCHEMATIC_MOON_DISTANCE_FACTOR, scaleForCamera } from "./scale";
import type { OrbitCamera } from "./state";

/** Vertical field of view of the camera (deg). */
export const FOV_DEG = 40;

/** Closest the camera comes to its target (AU): 3 Earth radii, at true scale. */
export const MIN_DISTANCE_AU = 1.3e-4;
/** Farthest the camera goes (AU): the whole system still fills a narrow phone view. */
export const MAX_DISTANCE_AU = 6;
/** Highest / lowest elevation (deg): never exactly over a pole, so the view does not flip. */
export const MAX_ELEVATION_DEG = 85;

/**
 * Target hand-over (AU, camera distance): beyond `TARGET_SUN_FROM_AU` the
 * camera circles the Sun, within `TARGET_EARTH_WITHIN_AU` the Earth; in
 * between the target slides from one to the other (smooth in log distance).
 */
export const TARGET_SUN_FROM_AU = 2;
export const TARGET_EARTH_WITHIN_AU = 1;

/** Keyboard: an arrow key turns the view by this much (deg). */
export const KEY_TURN_DEG = 5;
/** Keyboard: `+` / `−` divide / multiply the distance by this. */
export const KEY_ZOOM_FACTOR = 1.5;

/** Duration of the animated move to a preset (ms). */
export const PRESET_ANIMATION_MS = 1200;

/**
 * "Whole system" preset: direction and the smallest distance (as before task
 * 0028, so the space view looks the same on wide screens); narrow views back
 * off until the orbit fits (`fitDistanceAu`).
 */
export const SYSTEM_VIEW: OrbitCamera = { distance: 2.6, azimuthDeg: -100, elevationDeg: 25 };

/**
 * What the "whole system" preset keeps in sight around the Sun (AU): the
 * Earth's aphelion plus the enlarged Moon orbit (apogee ≈ 0.0027 AU), with a margin.
 */
export const SYSTEM_VIEW_RADIUS_AU = (1.017 + 0.0027 * SCHEMATIC_MOON_DISTANCE_FACTOR) * 1.04;

/**
 * "Earth" preset: distance (AU, the enlarged Moon orbit in view), elevation,
 * and the camera's direction from the Earth, counted from the direction of
 * the Sun – so the Earth is seen mostly lit, with the Sun out of the picture.
 */
export const EARTH_VIEW_DISTANCE_AU = 0.3;
export const EARTH_VIEW_ELEVATION_DEG = 20;
export const EARTH_VIEW_FROM_SUN_DEG = 50;

const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));

/**
 * The camera within its limits: distance in [MIN, MAX] (log scale, so NaN →
 * the "whole system" distance), azimuth in [−180, 180), elevation within
 * ±`MAX_ELEVATION_DEG`. Non-finite angles fall back to the system view.
 */
export function clampCamera(cam: OrbitCamera): OrbitCamera {
  const distance = Number.isNaN(cam.distance)
    ? SYSTEM_VIEW.distance
    : clamp(cam.distance, MIN_DISTANCE_AU, MAX_DISTANCE_AU);
  const azimuthDeg = Number.isFinite(cam.azimuthDeg)
    ? wrapDeg180(cam.azimuthDeg)
    : SYSTEM_VIEW.azimuthDeg;
  const elevationDeg = Number.isFinite(cam.elevationDeg)
    ? clamp(cam.elevationDeg, -MAX_ELEVATION_DEG, MAX_ELEVATION_DEG)
    : SYSTEM_VIEW.elevationDeg;
  return { distance, azimuthDeg, elevationDeg };
}

/** Camera position relative to its target, in the world frame. */
export function cameraOffsetWorld(cam: OrbitCamera): Vec3 {
  const az = cam.azimuthDeg * RAD_PER_DEG;
  const el = cam.elevationDeg * RAD_PER_DEG;
  return [
    cam.distance * Math.cos(el) * Math.cos(az),
    cam.distance * Math.cos(el) * Math.sin(az),
    cam.distance * Math.sin(el),
  ];
}

/** The camera state for a position `offset` (world frame) relative to the target; inverse of `cameraOffsetWorld`. */
export function cameraFromOffsetWorld([x, y, z]: Vec3): OrbitCamera {
  const distance = Math.hypot(x, y, z);
  if (!(distance > 0)) return clampCamera({ ...SYSTEM_VIEW, distance: MIN_DISTANCE_AU });
  return clampCamera({
    distance,
    azimuthDeg: Math.atan2(y, x) * DEG_PER_RAD,
    elevationDeg: Math.asin(clamp(z / distance, -1, 1)) * DEG_PER_RAD,
  });
}

/** Smoothstep 3u² − 2u³ of u clamped to [0, 1]: eases in and out, no jump in speed. */
export function smoothstep(u: number): number {
  const c = clamp(u, 0, 1);
  return c * c * (3 - 2 * c);
}

/**
 * How far the target has moved from the Sun (0) to the Earth (1) for a
 * camera at `distanceAu`; smooth and monotonic in log distance.
 */
export function targetBlend(distanceAu: number): number {
  if (!(distanceAu < TARGET_SUN_FROM_AU)) return 0;
  const u =
    Math.log(TARGET_SUN_FROM_AU / distanceAu) /
    Math.log(TARGET_SUN_FROM_AU / TARGET_EARTH_WITHIN_AU);
  return smoothstep(u);
}

/** The camera's target (world frame, AU) for a camera at `distanceAu` with the Earth at `earthAu` (Sun at the origin). */
export function cameraTargetAu(distanceAu: number, earthAu: Vec3): Vec3 {
  return scale(earthAu, targetBlend(distanceAu));
}

/**
 * Closest the camera comes to the Sun's centre, in radii of the Sun as drawn
 * (enlarged, scale.ts): the Sun is not drawn from inside (task 0036).
 */
export const SUN_CLEARANCE_RADII = 1.5;

/** Whether the orbit camera `cam` (Earth at `earthAu`) is closer to the Sun than `SUN_CLEARANCE_RADII`. */
export function cameraInSun(cam: OrbitCamera, earthAu: Vec3): boolean {
  const pos = add(cameraTargetAu(cam.distance, earthAu), cameraOffsetWorld(cam));
  return length(pos) < scaleForCamera(cam).sunRadiusAu * SUN_CLEARANCE_RADII;
}

/**
 * The camera kept out of the Sun (task 0036): circling the Earth at 0.6–1 AU
 * with the camera on the Sun's side could put it inside the enlarged Sun.
 * Then the distance is shortened, in the same direction, to just in front of
 * the Sun (largest distance outside it, found by bisection in log distance –
 * the Sun's size and the target both change with the distance). Any other
 * camera is returned unchanged.
 */
export function keepOutOfSun(cam: OrbitCamera, earthAu: Vec3): OrbitCamera {
  if (!cameraInSun(cam, earthAu)) return cam;
  let outside = MIN_DISTANCE_AU;
  let inside = cam.distance;
  if (cameraInSun({ ...cam, distance: outside }, earthAu)) return cam;
  for (let i = 0; i < 40; i++) {
    const mid = Math.sqrt(outside * inside);
    if (cameraInSun({ ...cam, distance: mid }, earthAu)) inside = mid;
    else outside = mid;
  }
  return { ...cam, distance: outside };
}

/**
 * Shortest camera distance (AU from the Sun) at which a circle of
 * `radiusAu` around the Sun in the ecliptic plane fits a view of `aspect`
 * (width / height) and vertical field of view `fovDeg`, seen from
 * `elevationDeg` above that plane. Across, the circle spans its full radius;
 * up and down it is foreshortened to radius · sin(elevation) (approximately,
 * ignoring perspective). On phones the width is the tight side.
 */
export function fitDistanceAu(
  radiusAu: number,
  aspect: number,
  fovDeg: number,
  elevationDeg: number,
): number {
  const halfV = (fovDeg / 2) * RAD_PER_DEG;
  const halfH = Math.atan(Math.tan(halfV) * (aspect > 0 ? aspect : 1));
  const across = radiusAu / Math.sin(halfH);
  const upDown = (radiusAu * Math.abs(Math.sin(elevationDeg * RAD_PER_DEG))) / Math.sin(halfV);
  return Math.max(across, upDown);
}

/** "Whole system" preset for a view of `aspect` (width / height): the Earth's orbit and the Moon's fit. */
export function systemViewCamera(aspect: number): OrbitCamera {
  const fit = fitDistanceAu(SYSTEM_VIEW_RADIUS_AU, aspect, FOV_DEG, SYSTEM_VIEW.elevationDeg);
  return clampCamera({ ...SYSTEM_VIEW, distance: Math.max(SYSTEM_VIEW.distance, fit) });
}

/**
 * A camera around the Earth at `earthAu`: `distance` AU away, its direction
 * `fromSunDeg` (counter-clockwise seen from the ecliptic north) from the
 * direction of the Sun, `elevationDeg` above the ecliptic plane.
 */
export function earthCamera(
  earthAu: Vec3,
  distance: number,
  fromSunDeg: number,
  elevationDeg: number,
): OrbitCamera {
  const [x, y] = earthAu;
  // Direction from the Earth to the Sun (at the origin), in the ecliptic plane.
  const sunwardDeg = Math.atan2(-y, -x) * DEG_PER_RAD;
  return clampCamera({ distance, azimuthDeg: sunwardDeg + fromSunDeg, elevationDeg });
}

/** "Earth" preset with the Earth at `earthAu`: close to the Earth, its lit side towards the camera. */
export function earthViewCamera(earthAu: Vec3): OrbitCamera {
  return earthCamera(
    earthAu,
    EARTH_VIEW_DISTANCE_AU,
    EARTH_VIEW_FROM_SUN_DEG,
    EARTH_VIEW_ELEVATION_DEG,
  );
}

/**
 * The camera after a key press on the focused figure, or null for any other
 * key: ←/→ turn around the target (the scene seems to turn with the key), ↑/↓
 * tilt (up = look from higher above), `+`/`−` zoom in / out.
 */
export function cameraAfterKey(cam: OrbitCamera, key: string): OrbitCamera | null {
  switch (key) {
    case "ArrowLeft":
      return clampCamera({ ...cam, azimuthDeg: cam.azimuthDeg + KEY_TURN_DEG });
    case "ArrowRight":
      return clampCamera({ ...cam, azimuthDeg: cam.azimuthDeg - KEY_TURN_DEG });
    case "ArrowUp":
      return clampCamera({ ...cam, elevationDeg: cam.elevationDeg + KEY_TURN_DEG });
    case "ArrowDown":
      return clampCamera({ ...cam, elevationDeg: cam.elevationDeg - KEY_TURN_DEG });
    case "+":
    case "=":
      return clampCamera({ ...cam, distance: cam.distance / KEY_ZOOM_FACTOR });
    case "-":
    case "−":
      return clampCamera({ ...cam, distance: cam.distance * KEY_ZOOM_FACTOR });
    default:
      return null;
  }
}

/**
 * The camera a fraction `u` ∈ [0, 1] of the way from `a` to `b`, eased in and
 * out: distance log-linear (zoom feels even), azimuth the short way round,
 * elevation linear.
 */
export function interpolateCamera(a: OrbitCamera, b: OrbitCamera, u: number): OrbitCamera {
  const e = smoothstep(u);
  if (e >= 1) return b;
  const dAz = wrapDeg180(b.azimuthDeg - a.azimuthDeg);
  return clampCamera({
    distance: a.distance * (b.distance / a.distance) ** e,
    azimuthDeg: a.azimuthDeg + dAz * e,
    elevationDeg: a.elevationDeg + (b.elevationDeg - a.elevationDeg) * e,
  });
}

/** Whether two camera states look the same (used to stop the loop once damping has died out). */
export function camerasClose(a: OrbitCamera, b: OrbitCamera): boolean {
  return (
    Math.abs(Math.log(a.distance / b.distance)) < 1e-6 &&
    Math.abs(wrapDeg180(a.azimuthDeg - b.azimuthDeg)) < 1e-4 &&
    Math.abs(a.elevationDeg - b.elevationDeg) < 1e-4
  );
}
