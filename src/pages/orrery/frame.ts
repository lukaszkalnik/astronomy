/**
 * Frames of the 3D model (task 0025, shared design decision 3).
 *
 * World frame: heliocentric ecliptic of date, right-handed, x towards the
 * vernal equinox, z towards the ecliptic north pole. three.js uses y-up, so
 * world vectors are converted here and only here:
 *   render = (x, z, −y)   (ex → X, ey → −Z, ez → Y; still right-handed).
 * Pure functions, no three.js import, so they are unit-tested without a GPU.
 */
import { mulMat3, RAD_PER_DEG, transposeMat3, type Mat3, type Vec3 } from "../../lib/astro";
import type { OrbitCamera } from "./state";

/** World (ecliptic, z-up) → three.js render frame (y-up). */
export function toRenderFrame([x, y, z]: Vec3): Vec3 {
  return [x, z, -y];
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

/** The world → render frame conversion as a matrix (render = T · world). */
const TO_RENDER: Mat3 = [
  [1, 0, 0],
  [0, 0, 1],
  [0, -1, 0],
];

/**
 * A rotation `m` of the world frame expressed in the render frame:
 * T · m · Tᵀ. Used for the Earth's tilt and spin: a three.js sphere's own
 * axes (x → longitude 0°, −z → longitude 90° E, y → North Pole, given by its
 * texture coordinates) are `toRenderFrame` of the Earth-fixed axes, so this
 * turns the textured sphere exactly like `earthToEcliptic` turns the Earth.
 */
export function rotationToRenderFrame(m: Mat3): Mat3 {
  return mulMat3(mulMat3(TO_RENDER, m), transposeMat3(TO_RENDER));
}

/** Largest device pixel ratio the 3D canvas renders at (performance on HiDPI phones). */
export const MAX_PIXEL_RATIO = 2;

/** The device pixel ratio to render at: capped at `MAX_PIXEL_RATIO`, at least 1. */
export function renderPixelRatio(devicePixelRatio: number): number {
  if (!Number.isFinite(devicePixelRatio) || devicePixelRatio < 1) return 1;
  return Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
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
