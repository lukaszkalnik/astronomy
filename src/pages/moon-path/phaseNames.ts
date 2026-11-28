/** German display names of the Moon phases (UI text; moves to the i18n catalogs in task 0014). */

import type { MoonPhaseKey } from "../../lib/astro";

export const PHASE_NAMES: Record<MoonPhaseKey, string> = {
  new: "Neumond",
  waxingCrescent: "Zunehmende Sichel",
  firstQuarter: "Zunehmender Halbmond",
  waxingGibbous: "Zunehmender Mond",
  full: "Vollmond",
  waningGibbous: "Abnehmender Mond",
  lastQuarter: "Abnehmender Halbmond",
  waningCrescent: "Abnehmende Sichel",
};
