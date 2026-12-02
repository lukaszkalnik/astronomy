/**
 * Catalog type of the privacy policy (task 0017). The page is static text,
 * filled at build time, so it has no runtime loaders.
 */
import type de from "./de";
import type { CatalogOf } from "../translate";

export type PrivacyCatalog = CatalogOf<typeof de>;
