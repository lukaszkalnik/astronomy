/**
 * Scale blend of the 3D model (task 0025, shared design decision 4; task 0027).
 *
 * At true scale the Earth is invisible from outside its orbit and the Moon's
 * orbit lies inside the Sun's disc. So sizes and the Earth–Moon distance are
 * enlarged by a blend `s ∈ [0, 1]`: `s = 0` (space view) uses the schematic
 * factors below, `s = 1` (near the Earth, on the surface) true sizes. In
 * between, each factor is interpolated logarithmically, f(s) = F^(1 − s).
 * Directions are never changed, and the Earth's distance from the Sun is
 * always true (1 AU): only the radii and the Earth–Moon distance grow.
 * Pure functions, unit-tested.
 */
import { AU_KM, EARTH_RADIUS_KM, MOON_RADIUS_KM, SUN_RADIUS_KM } from "../../lib/astro";

/** Enlargement of the Sun's radius in the space view (s = 0). */
export const SCHEMATIC_SUN_FACTOR = 25;
/** Enlargement of the Earth's and the Moon's radius in the space view (same factor for both). */
export const SCHEMATIC_BODY_FACTOR = 1500;
/** Enlargement of the Earth–Moon distance in the space view. */
export const SCHEMATIC_MOON_DISTANCE_FACTOR = 90;

/** True radii in AU (the world frame's unit). */
export const SUN_RADIUS_AU = SUN_RADIUS_KM / AU_KM;
export const EARTH_RADIUS_AU = EARTH_RADIUS_KM / AU_KM;
export const MOON_RADIUS_AU = MOON_RADIUS_KM / AU_KM;

/**
 * Camera distances (AU, from the camera's target) between which the blend
 * runs: schematic at or beyond `SCHEMATIC_FROM_AU` (the "whole system" view,
 * camera.ts), true at or within `TRUE_WITHIN_AU` (≈ 4.7 Earth radii, just
 * above the closest zoom), log-linear in between (task 0028). Spread over
 * the whole zoom, the enlargement shrinks more slowly than the camera comes
 * closer, so the Earth keeps growing on screen while zooming in: its size on
 * screen goes as distance^−(1 − ln 1500 / ln(SCHEMATIC_FROM_AU / TRUE_WITHIN_AU)) ≈ d^−0.23.
 * A narrower range (first guess 0.5 … 0.0032 AU) made the Earth shrink while
 * the visitor zoomed towards it.
 */
export const SCHEMATIC_FROM_AU = 2.6;
export const TRUE_WITHIN_AU = 2e-4;

/** Exaggeration factors at a blend `s` (1 = true size). */
export interface ScaleFactors {
  /** Sun radius × this. */
  sun: number;
  /** Earth and Moon radius × this. */
  body: number;
  /** Earth–Moon distance × this. */
  moonDistance: number;
}

/** Sizes in the scene (AU) at a blend `s`. */
export interface SceneScale {
  /** The blend, clamped to [0, 1]. */
  s: number;
  factors: ScaleFactors;
  sunRadiusAu: number;
  earthRadiusAu: number;
  moonRadiusAu: number;
}

/** `s` clamped to [0, 1] (NaN → 0, the space view). */
function clamp01(s: number): number {
  if (!(s > 0)) return 0;
  return Math.min(s, 1);
}

/** F^(1 − s): F at s = 0, 1 at s = 1, falling monotonically in between (for F ≥ 1). */
function blend(f: number, s: number): number {
  return f ** (1 - s);
}

/** Factors and sizes of the scene at the blend `s` (0 = schematic, 1 = true scale). */
export function sceneScale(s: number): SceneScale {
  const c = clamp01(s);
  const factors: ScaleFactors = {
    sun: blend(SCHEMATIC_SUN_FACTOR, c),
    body: blend(SCHEMATIC_BODY_FACTOR, c),
    moonDistance: blend(SCHEMATIC_MOON_DISTANCE_FACTOR, c),
  };
  return {
    s: c,
    factors,
    sunRadiusAu: SUN_RADIUS_AU * factors.sun,
    earthRadiusAu: EARTH_RADIUS_AU * factors.body,
    moonRadiusAu: MOON_RADIUS_AU * factors.body,
  };
}

/**
 * The blend for a camera at `distanceAu` from its target: 0 beyond
 * `SCHEMATIC_FROM_AU`, 1 within `TRUE_WITHIN_AU`, log-linear in between.
 */
export function scaleBlendForDistance(distanceAu: number): number {
  if (!(distanceAu < SCHEMATIC_FROM_AU)) return 0;
  if (distanceAu <= TRUE_WITHIN_AU) return 1;
  return Math.log(SCHEMATIC_FROM_AU / distanceAu) / Math.log(SCHEMATIC_FROM_AU / TRUE_WITHIN_AU);
}

/** Whether the scene shows true proportions (all factors 1, to display precision). */
export function isTrueScale(sc: SceneScale): boolean {
  return sc.s >= 1;
}

/** The scene's sizes for a camera at `camera.distance` AU from its target. */
export function scaleForCamera(camera: { distance: number }): SceneScale {
  return sceneScale(scaleBlendForDistance(camera.distance));
}
