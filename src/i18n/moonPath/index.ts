/** Catalog type and lazy loaders of the moon path page. */
import type de from "./de";
import type { CatalogLoaders } from "../loaders";
import type { CatalogOf } from "../translate";

export type MoonPathCatalog = CatalogOf<typeof de>;

export const moonPathLoaders: CatalogLoaders<MoonPathCatalog> = {
  de: () => import("./de"),
  en: () => import("./en"),
  fr: () => import("./fr"),
  pl: () => import("./pl"),
  "en-US": () => import("./en-US"),
};
