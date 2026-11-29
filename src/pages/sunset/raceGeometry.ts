/**
 * Geometry of the race view (horizon figure): what the observer sees when
 * facing the setting point (task 0032). Near the horizon the daily path is
 * drawn as a straight line that meets the horizon at the true crossing
 * angle γ. Pure functions; degrees on the sky, x along the horizon, y up.
 */

import { RAD_PER_DEG, SUN_DIAMETER_DEG, type SunsetGeometry } from "../../lib/astro";

type Ok = Extract<SunsetGeometry, { state: "ok" }>;

/** Unit direction of the path going down (x along the horizon towards `side`, y up). */
export function racePathDir(gammaDeg: number, side: 1 | -1): [number, number] {
  const gam = gammaDeg * RAD_PER_DEG;
  return [Math.cos(gam) * side, -Math.sin(gam)];
}

/**
 * Centre of the solar disc `raceMin` minutes after its upper edge touched the
 * horizon (capped at the end of the sunset): offset from the start point on
 * the horizon, degrees. The height drops at dh/dt; the disc moves along the path.
 */
export function raceSunDeg(g: Ok, raceMin: number, side: 1 | -1): { xDeg: number; altDeg: number } {
  const tMin = Math.min(raceMin, g.durationMin);
  const startAlt = SUN_DIAMETER_DEG / 2;
  const drop = (g.rateDegPerHour / 60) * tMin;
  const [dx, dy] = racePathDir(g.gammaDeg, side);
  const along = drop / -dy; // distance along the path, degrees
  return { xDeg: along * dx, altDeg: startAlt + along * dy };
}
