import type { Lang } from "./locales";

/**
 * Lazy loaders of one namespace: one chunk per language, so a page downloads
 * only the language it shows. `en-US` is an optional partial override
 * (US spelling) applied on top of `en`.
 */
export type CatalogLoaders<C> = {
  readonly [L in Lang]: () => Promise<{ default: C }>;
} & {
  readonly "en-US": (() => Promise<{ default: Partial<C> }>) | null;
};
