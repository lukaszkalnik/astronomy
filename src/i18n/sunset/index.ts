/** Catalog type and lazy loaders of the sunset page. */
import type de from "./de";
import type { CatalogLoaders } from "../loaders";
import type { CatalogOf } from "../translate";

export type SunsetCatalog = CatalogOf<typeof de>;

export const sunsetLoaders: CatalogLoaders<SunsetCatalog> = {
  de: () => import("./de"),
  en: () => import("./en"),
  fr: () => import("./fr"),
  pl: () => import("./pl"),
  "en-US": () => import("./en-US"),
};
