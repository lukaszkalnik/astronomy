/** Preset locations of the place menu. Longitude east positive. */

import type { MoonPathKey } from "./i18n";

export interface Place {
  /** URL slug (`?place=…`, task 0010): lowercase English, stable. */
  slug: string;
  /** Catalog key of the display name. */
  nameKey: MoonPathKey;
  latDeg: number;
  lonDeg: number;
}

export const PLACES: readonly Place[] = [
  { slug: "cologne", nameKey: "placeCologne", latDeg: 50.94, lonDeg: 6.96 },
  { slug: "gliwice", nameKey: "placeGliwice", latDeg: 50.29, lonDeg: 18.67 },
  { slug: "north-cape", nameKey: "placeNorthCape", latDeg: 71.17, lonDeg: 25.78 },
  { slug: "rome", nameKey: "placeRome", latDeg: 41.9, lonDeg: 12.5 },
  { slug: "cairo", nameKey: "placeCairo", latDeg: 30.04, lonDeg: 31.24 },
  { slug: "quito", nameKey: "placeQuito", latDeg: -0.18, lonDeg: -78.47 },
  { slug: "sydney", nameKey: "placeSydney", latDeg: -33.87, lonDeg: 151.21 },
];
