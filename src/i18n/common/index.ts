/** Catalog type and lazy loaders of the shared namespace. */
import type de from "./de";
import type { CatalogLoaders } from "../loaders";
import type { CatalogOf } from "../translate";

export type CommonCatalog = CatalogOf<typeof de>;

export const commonLoaders: CatalogLoaders<CommonCatalog> = {
  de: () => import("./de"),
  en: () => import("./en"),
  fr: () => import("./fr"),
  pl: () => import("./pl"),
  "en-US": null,
};
