/** Preset locations of the place menu. Longitude east positive. */

import type { MoonPathKey } from "./i18n";

export interface Place {
  /** Catalog key of the display name. */
  nameKey: MoonPathKey;
  latDeg: number;
  lonDeg: number;
}

export const PLACES: readonly Place[] = [
  { nameKey: "placeCologne", latDeg: 50.94, lonDeg: 6.96 },
  { nameKey: "placeGliwice", latDeg: 50.29, lonDeg: 18.67 },
  { nameKey: "placeNorthCape", latDeg: 71.17, lonDeg: 25.78 },
  { nameKey: "placeRome", latDeg: 41.9, lonDeg: 12.5 },
  { nameKey: "placeCairo", latDeg: 30.04, lonDeg: 31.24 },
  { nameKey: "placeQuito", latDeg: -0.18, lonDeg: -78.47 },
  { nameKey: "placeSydney", latDeg: -33.87, lonDeg: 151.21 },
];
