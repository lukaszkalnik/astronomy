/** Catalog type and lazy loaders of the orrery page (3D model, task 0025). */
import type de from "./de";
import type { CatalogLoaders } from "../loaders";
import type { CatalogOf } from "../translate";

export type OrreryCatalog = CatalogOf<typeof de>;

export const orreryLoaders: CatalogLoaders<OrreryCatalog> = {
  de: () => import("./de"),
  en: () => import("./en"),
  fr: () => import("./fr"),
  pl: () => import("./pl"),
  "en-US": null,
};
