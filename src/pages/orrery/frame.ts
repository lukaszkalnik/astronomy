/**
 * Frames of the 3D model (task 0025, shared design decision 3).
 *
 * World frame: heliocentric ecliptic of date, right-handed, x towards the
 * vernal equinox, z towards the ecliptic north pole. three.js uses y-up, so
 * world vectors are converted here and only here:
 *   render = (x, z, −y)   (ex → X, ey → −Z, ez → Y; still right-handed).
 * Pure functions, no three.js import, so they are unit-tested without a GPU.
 */
import { RAD_PER_DEG, type Vec3 } from "../../lib/astro";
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

/**
 * Direction of the Earth's north pole in the ecliptic frame, for obliquity
 * `epsDeg`: the celestial north pole lies at ecliptic longitude 90°,
 * latitude 90° − ε (Meeus, *Astronomical Algorithms*, ch. 13).
 */
export function earthAxisWorld(epsDeg: number): Vec3 {
  const eps = epsDeg * RAD_PER_DEG;
  return [0, Math.sin(eps), Math.cos(eps)];
}

/** Largest device pixel ratio the 3D canvas renders at (performance on HiDPI phones). */
export const MAX_PIXEL_RATIO = 2;

/** The device pixel ratio to render at: capped at `MAX_PIXEL_RATIO`, at least 1. */
export function renderPixelRatio(devicePixelRatio: number): number {
  if (!Number.isFinite(devicePixelRatio) || devicePixelRatio < 1) return 1;
  return Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
}
