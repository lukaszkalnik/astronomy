/**
 * Compass points of an azimuth (task 0029): the abbreviation on the horizon
 * and in the readout ("SE", common catalog) and the word for the figure's
 * label ("south-east", orrery catalog). Azimuth from North, clockwise.
 */
import { normDeg } from "../../lib/astro";

/** Catalog keys of the eight points, from North clockwise (abbreviations, common namespace). */
const COMPASS_KEYS = [
  "compassN",
  "compassNE",
  "compassE",
  "compassSE",
  "compassS",
  "compassSW",
  "compassW",
  "compassNW",
] as const;
/** The same points as words (orrery namespace). */
const DIRECTION_KEYS = [
  "dirN",
  "dirNE",
  "dirE",
  "dirSE",
  "dirS",
  "dirSW",
  "dirW",
  "dirNW",
] as const;

export type CompassKey = (typeof COMPASS_KEYS)[number];
export type DirectionKey = (typeof DIRECTION_KEYS)[number];

/** Index (0 = N … 7 = NW) of the nearest of the eight compass points (sectors of 45° centred on them). */
function sector(azDeg: number): number {
  return Math.round(normDeg(azDeg) / 45) % 8;
}

/** Catalog key of the abbreviation (common namespace), e.g. "compassSE". */
export function compassKey(azDeg: number): CompassKey {
  return COMPASS_KEYS[sector(azDeg)] ?? COMPASS_KEYS[0];
}

/** Catalog key of the direction word (orrery namespace), e.g. "dirSE". */
export function directionKey(azDeg: number): DirectionKey {
  return DIRECTION_KEYS[sector(azDeg)] ?? DIRECTION_KEYS[0];
}

/** The eight compass points with their azimuths (horizon labels); `main` for N, E, S, W. */
export const COMPASS_POINTS: readonly { key: CompassKey; azDeg: number; main: boolean }[] =
  COMPASS_KEYS.map((key, i) => ({ key, azDeg: i * 45, main: i % 2 === 0 }));
