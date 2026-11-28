/** The moon path page's i18n handle: `t()` for its catalog plus the formatters. */
import type { MoonPathCatalog } from "../../i18n/moonPath";
import type { PageI18n } from "../../i18n/page";
import type { StringKey } from "../../i18n/translate";
import type { MoonPhaseKey } from "../../lib/astro";

export type Text = PageI18n<MoonPathCatalog>;
export type MoonPathKey = StringKey<MoonPathCatalog>;

/** Catalog key of each Moon phase name (keys come from `moonPhaseName()`). */
export const PHASE_KEYS: Readonly<Record<MoonPhaseKey, MoonPathKey>> = {
  new: "phaseNew",
  waxingCrescent: "phaseWaxingCrescent",
  firstQuarter: "phaseFirstQuarter",
  waxingGibbous: "phaseWaxingGibbous",
  full: "phaseFull",
  waningGibbous: "phaseWaningGibbous",
  lastQuarter: "phaseLastQuarter",
  waningCrescent: "phaseWaningCrescent",
};

/** "50,9° Nord" / "33,9° Süd" (one decimal, hemisphere word from the catalog). */
export function latitudeText(tx: Text, latDeg: number): string {
  return tx.t(latDeg >= 0 ? "latNorth" : "latSouth", { lat: tx.fmt.decimal(Math.abs(latDeg), 1) });
}
