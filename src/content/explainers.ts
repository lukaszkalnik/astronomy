/**
 * Registry of all explainers (task 0008; extended with topic, thumbnail and
 * description by the landing page, task 0013). The single source of truth for
 * the generated pages (build/i18nPages.ts) and the shared site navigation
 * (build/siteChrome.ts). Imported by vite.config.ts: explicit `.ts` imports only.
 */

export interface Explainer {
  /** English page name, also the folder in src/pages/ and the i18n namespace's page. */
  slug: "moon-path" | "sunset" | "orrery";
  /** File below the language folder (`/{lang}/…`); "" is its index.html. */
  path: string;
  /** Short title in the site navigation (a key of the common catalog). */
  navKey: `common.${string}`;
}

/** In navigation order; the first is the start page `/{lang}/` (task 0044). */
export const EXPLAINERS: readonly Explainer[] = [
  { slug: "orrery", path: "", navKey: "common.navOrrery" },
  { slug: "moon-path", path: "moon-path.html", navKey: "common.navMoonPath" },
  { slug: "sunset", path: "sunset.html", navKey: "common.navSunset" },
];
