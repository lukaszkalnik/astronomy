/** Catalog keys of the planets' names (task 0037): figure labels, readout, aria-label. */
import type { PlanetKey } from "../../lib/astro";

export const PLANET_TEXT = {
  mercury: "planetMercury",
  venus: "planetVenus",
  mars: "planetMars",
  jupiter: "planetJupiter",
  saturn: "planetSaturn",
} as const satisfies Record<PlanetKey, string>;
