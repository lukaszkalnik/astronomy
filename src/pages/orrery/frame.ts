/**
 * Frames of the 3D model (task 0025, shared design decision 3).
 *
 * World frame: heliocentric ecliptic of date, right-handed, x towards the
 * vernal equinox, z towards the ecliptic north pole. three.js uses y-up, so
 * world vectors are converted here and only here:
 *   render = (x, z, −y)   (ex → X, ey → −Z, ez → Y; still right-handed).
 * Pure functions, no three.js import, so they are unit-tested without a GPU.
 */
import { mulMat3, transposeMat3, type Mat3, type Vec3 } from "../../lib/astro";

/** World (ecliptic, z-up) → three.js render frame (y-up). */
export function toRenderFrame([x, y, z]: Vec3): Vec3 {
  return [x, z, -y];
}

/** three.js render frame (y-up) → world (ecliptic, z-up); inverse of `toRenderFrame`. */
export function fromRenderFrame([x, y, z]: Vec3): Vec3 {
  return [x, -z, y];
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
 * Local frame of the surface view (east, north, up; sky.ts) → the render
 * frame of the surface scene (y-up): render = (east, up, −north), right-handed.
 */
export function localToRenderFrame([e, n, u]: Vec3): Vec3 {
  return [e, u, -n];
}
