/**
 * Planets (task 0037) against JPL Horizons (https://ssd.jpl.nasa.gov/horizons/),
 * retrieved 2026-11-30 via the Horizons API: observer tables, bodies 199,
 * 299, 499, 599, 699, quantities 4 (azimuth / elevation) and 9 (APmag),
 * time scale UT, APPARENT=AIRLESS (no refraction, like our model).
 * Topocentric sites (geodetic, height 0): Köln 50.94° N 6.96° E,
 * Sydney 33.87° S 151.21° E.
 *
 * Tolerances: position ±0.5° (as the Moon, task 0004; observed ≤ 0.03°,
 * light time and aberration left out); magnitude ±0.3 (Schlyter's formulas,
 * observed ≤ 0.23; Horizons uses newer phase curves).
 */

import { describe, expect, it } from "vitest";
import { wrapDeg180 } from "./angles";
import type { PlanetKey } from "./planets";
import { planetPosition } from "./position";

const KOELN = { latDeg: 50.94, lonDeg: 6.96 };
const SYDNEY = { latDeg: -33.87, lonDeg: 151.21 };
type Site = typeof KOELN;
/** [planet, UTC time, site, Horizons azimuth °, elevation °, APmag] */
type PlanetRef = readonly [PlanetKey, string, Site, number, number, number];

const T = [
  "2026-01-15T05:00Z",
  "2026-04-10T20:00Z",
  "2026-07-01T03:00Z",
  "2026-11-30T18:00Z",
  "2030-05-20T21:00Z",
] as const;

/** Horizons rows per planet and site, in the order of `T`: [azimuth, elevation, APmag]. */
const ROWS: Record<PlanetKey, [Site, (readonly [number, number, number])[]][]> = {
  mercury: [
    [
      KOELN,
      [
        [100.778965, -21.988134, -1.054],
        [321.668969, -37.356092, 0.168],
        [32.738511, -14.682508, 2.238],
        [280.334333, -29.719718, -0.679],
        [345.518586, -28.218027, 0.523],
      ],
    ],
    [
      SYDNEY,
      [
        [270.866781, 47.140498, -1.055],
        [79.593182, 22.847916, 0.168],
        [2.741084, 37.661659, 2.238],
        [108.693757, 2.138945, -0.679],
        [55.729062, 26.436704, 0.523],
      ],
    ],
  ],
  venus: [
    [
      KOELN,
      [
        [94.691204, -24.582597, -3.908],
        [291.33633, 3.375396, -3.901],
        [8.118081, -22.322638, -4.07],
        [307.564024, -37.181808, -4.873],
        [359.921975, -32.472208, -3.984],
      ],
    ],
    [
      SYDNEY,
      [
        [277.438192, 51.582815, -3.908],
        [87.702563, -26.046784, -3.901],
        [32.445171, 33.129058, -4.07],
        [89.896484, 17.168971, -4.874],
        [46.888281, 37.219089, -3.984],
      ],
    ],
  ],
  mars: [
    [
      KOELN,
      [
        [97.870259, -22.753767, 1.016],
        [317.548137, -31.582677, 1.224],
        [78.089188, 16.50073, 1.414],
        [12.830328, -25.251915, 0.42],
        [323.739554, -10.927793, 1.265],
      ],
    ],
    [
      SYDNEY,
      [
        [274.175042, 48.85081, 1.016],
        [79.562615, 16.153183, 1.224],
        [306.801015, 14.21786, 1.414],
        [29.984008, 37.942187, 0.42],
        [64.210405, 0.974282, 1.265],
      ],
    ],
  ],
  jupiter: [
    [
      KOELN,
      [
        [281.224343, 19.880065, -2.672],
        [240.603541, 49.324704, -2.133],
        [27.610238, -14.20067, -1.809],
        [18.463211, -23.968491, -2.189],
        [150.748305, 17.316554, -2.522],
      ],
    ],
    [
      SYDNEY,
      [
        [91.456517, -45.0346, -2.672],
        [169.226642, -78.739795, -2.133],
        [8.116022, 35.175021, -1.809],
        [23.563731, 39.627235, -2.189],
        [241.544575, -9.917125, -2.522],
      ],
    ],
  ],
  saturn: [
    [
      KOELN,
      [
        [24.170856, -39.794581, 1.025],
        [312.124288, -27.74499, 0.932],
        [128.037464, 30.482312, 0.774],
        [152.445742, 36.575979, 0.607],
        [324.603606, -14.064872, 0.081],
      ],
    ],
    [
      SYDNEY,
      [
        [31.587103, 55.282063, 1.025],
        [81.938296, 10.534686, 0.932],
        [266.442131, -11.362942, 0.774],
        [251.201698, -26.948447, 0.607],
        [65.030091, 4.119338, 0.081],
      ],
    ],
  ],
};

const CASES: PlanetRef[] = Object.entries(ROWS).flatMap(([planet, sites]) =>
  sites.flatMap(([site, rows]) =>
    rows.map(([az, alt, mag], i) => [planet as PlanetKey, T[i] ?? "", site, az, alt, mag] as const),
  ),
);

const name = ([planet, iso, site]: PlanetRef): string =>
  `${planet} ${site === KOELN ? "Köln" : "Sydney"} ${iso}`;

describe("planet altitude / azimuth and magnitude vs. JPL Horizons", () => {
  it.each(CASES.map((r) => [name(r), r] as const))(
    "%s",
    (_, [planet, iso, site, azDeg, altDeg, mag]) => {
      const p = planetPosition(planet, Date.parse(iso), site.latDeg, site.lonDeg);
      expect(Math.abs(p.altDeg - altDeg)).toBeLessThan(0.5);
      // Near the zenith the azimuth is ill-defined: compare it scaled by cos(alt).
      expect(
        Math.abs(wrapDeg180(p.azDeg - azDeg)) * Math.cos((altDeg * Math.PI) / 180),
      ).toBeLessThan(0.5);
      expect(Math.abs(p.mag - mag)).toBeLessThan(0.3);
    },
  );
});
