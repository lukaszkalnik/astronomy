/**
 * Where everything stands in the 3D model at a time `tMs` (task 0027): the
 * scene-graph math, in the world frame (heliocentric ecliptic of date, AU,
 * z-up; see frame.ts). Positions come only from the astronomy core (task
 * 0026); the scale blend (scale.ts) stretches the Earth–Moon distance but
 * never a direction. Pure, so it is unit-tested without a GPU.
 */
import {
  add,
  earthHeliocentricAu,
  earthOrientation,
  MS_PER_DAY,
  moonGeocentricAu,
  moonPhaseName,
  scale,
  sunMoonPosition,
  type Mat3,
  type MoonPhaseKey,
  type Vec3,
} from "../../lib/astro";
import type { SceneScale } from "./scale";

/** Mean length of the year the Earth's orbit is sampled over (sidereal year, days). */
export const SIDEREAL_YEAR_DAYS = 365.256363;
/** One orbit of the Moon relative to the stars (sidereal month, days). */
export const SIDEREAL_MONTH_DAYS = 27.321662;

export interface SceneLayout {
  /** Earth's centre, AU (true distance from the Sun). */
  earthAu: Vec3;
  /** Moon's centre relative to the Earth's centre, AU, with the scale blend's distance factor. */
  moonFromEarthAu: Vec3;
  /** Moon's centre, AU (`earthAu + moonFromEarthAu`). */
  moonAu: Vec3;
  /** Earth-fixed frame → ecliptic frame (tilt and rotation of the Earth). */
  earthToEcliptic: Mat3;
}

/** Positions and the Earth's orientation at `tMs` for the scale `sc`. */
export function sceneLayout(tMs: number, sc: SceneScale): SceneLayout {
  const earthAu = earthHeliocentricAu(tMs);
  const moonFromEarthAu = scale(moonGeocentricAu(tMs), sc.factors.moonDistance);
  return {
    earthAu,
    moonFromEarthAu,
    moonAu: add(earthAu, moonFromEarthAu),
    earthToEcliptic: earthOrientation(tMs).earthToEcliptic,
  };
}

/** Orbit samples start at whole periods after this moment (J2000.0, 2000-01-01 12:00 UTC). */
const ORBIT_EPOCH_MS = Date.UTC(2000, 0, 1, 12);

/**
 * Start of the sampled orbit that holds `tMs`: the last whole period after
 * the epoch (task 0039). Anchored like this, the samples – and the dashes of
 * the Moon's orbit, which count from the first sample – stay put while time
 * runs, instead of turning with the body.
 */
export function orbitStartMs(tMs: number, periodMs: number): number {
  return ORBIT_EPOCH_MS + Math.floor((tMs - ORBIT_EPOCH_MS) / periodMs) * periodMs;
}

/**
 * `count` points of `position` at `start + k · periodMs / count` (k = 0 … count − 1)
 * with `start = orbitStartMs(tMs, periodMs)`: one closed orbit that holds the
 * body at `tMs` (between two samples). Point k marks the same place on the
 * orbit for every `tMs` of that period.
 */
function sampleOrbit(
  tMs: number,
  periodMs: number,
  count: number,
  position: (t: number) => Vec3,
): Vec3[] {
  const start = orbitStartMs(tMs, periodMs);
  return Array.from({ length: count }, (_, k) => position(start + (k * periodMs) / count));
}

export const EARTH_ORBIT_PERIOD_MS = SIDEREAL_YEAR_DAYS * MS_PER_DAY;
export const MOON_ORBIT_PERIOD_MS = SIDEREAL_MONTH_DAYS * MS_PER_DAY;

/** The Earth's orbit around the Sun: one sidereal year of positions (see `sampleOrbit`), AU. */
export function earthOrbitAu(tMs: number, count: number): Vec3[] {
  return sampleOrbit(tMs, EARTH_ORBIT_PERIOD_MS, count, earthHeliocentricAu);
}

/**
 * The Moon's orbit around the Earth (relative to the Earth's centre, with the
 * scale blend's distance factor): one sidereal month of positions (see `sampleOrbit`), AU.
 */
export function moonOrbitAu(tMs: number, count: number, sc: SceneScale): Vec3[] {
  return sampleOrbit(tMs, MOON_ORBIT_PERIOD_MS, count, (t) =>
    scale(moonGeocentricAu(t), sc.factors.moonDistance),
  );
}

/** The Moon's phase at `tMs` (a key for the catalog; the same everywhere on the Earth). */
export function moonPhaseAt(tMs: number): MoonPhaseKey {
  // Illuminated fraction and waxing do not depend on the observer's place.
  const p = sunMoonPosition(tMs, 0, 0);
  return moonPhaseName(p.illuminatedFraction, p.waxing);
}
