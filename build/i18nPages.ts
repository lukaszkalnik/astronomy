/**
 * Vite plugin (task 0014): generates the localized HTML pages from the
 * templates in src/pages/{page}/page.html and the catalogs in src/i18n/.
 *
 *   /index.html            language choice (redirects to the browser language)
 *   /404.html              "not found", all languages
 *   /{lang}/index.html     3D model of Sun, Earth and Moon (start page, task 0044)
 *   /{lang}/moon-path.html moon path page
 *   /{lang}/sunset.html    sunset page
 *   /{lang}/privacy.html   privacy policy (task 0017; German is binding)
 *
 * The generated files are not committed (.gitignore); they are written before
 * Vite reads them, on every build and dev-server start, and again in dev when
 * a template changes. Catalog changes restart the dev server (the catalogs
 * are dependencies of the config).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { Plugin } from "vite";
import { EXPLAINERS, type Explainer } from "../src/content/explainers.ts";
import { lookupMessage } from "../src/i18n/catalogs.ts";
import { FALLBACK_LANG, LANGS, OG_LOCALE, type Lang } from "../src/i18n/locales.ts";
import { escapeHtml, renderTemplate, type TemplateLang } from "../src/i18n/template.ts";
import { CONTROLLER_NAME, obfuscatedEmail } from "../src/content/contact.ts";
import { insertSiteChrome, PRIVACY_PATH, type InfoPage } from "./siteChrome.ts";

/** Public URL of the deployed site (canonical, og:url, hreflang). */
export const SITE_URL = "https://lukaszkalnik.github.io/astronomy/";

interface LocalizedPage {
  slug: Explainer["slug"] | InfoPage;
  template: string;
  /** Path below the language folder ("" for its index.html). */
  path: string;
}

/** Pages generated once per language: one per explainer of the registry, then the privacy policy. */
export const LOCALIZED_PAGES: readonly LocalizedPage[] = [
  ...EXPLAINERS.map((e) => ({
    slug: e.slug,
    template: `src/pages/${e.slug}/page.html`,
    path: e.path,
  })),
  { slug: "privacy", template: "src/pages/privacy/page.html", path: PRIVACY_PATH },
];

/** Pages generated once, in the fallback language (with each-lang blocks). */
export const ROOT_PAGES = [
  { template: "src/pages/language-select/page.html", out: "index.html" },
  { template: "src/pages/not-found/page.html", out: "404.html" },
] as const;

const fileOf = (path: string): string => (path === "" ? "index.html" : path);

/** Output file of a localized page, relative to the project root. */
export const localizedFile = (lang: Lang, page: LocalizedPage): string =>
  `${lang}/${fileOf(page.path)}`;

/** hreflang alternates and og:locale:alternate for the page at `path` (below each language). */
function alternates(path: string | null, lang: Lang): string {
  const links = LANGS.map(
    (l) =>
      `<link rel="alternate" hreflang="${l}" href="${escapeHtml(`${SITE_URL}${l}/${path ?? ""}`)}" />`,
  );
  links.push(
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(
      path === null ? SITE_URL : `${SITE_URL}${FALLBACK_LANG}/${path}`,
    )}" />`,
  );
  if (path !== null) {
    links.unshift(`<link rel="canonical" href="${escapeHtml(`${SITE_URL}${lang}/${path}`)}" />`);
    for (const l of LANGS) {
      if (l !== lang)
        links.push(`<meta property="og:locale:alternate" content="${OG_LOCALE[l]}" />`);
    }
  }
  return links.join("\n    ");
}

function templateLang(lang: Lang, path: string | null): TemplateLang<Lang> {
  return {
    lang,
    message: (key) => lookupMessage(lang, key),
    vars: {
      lang,
      ogLocale: OG_LOCALE[lang],
      url: path === null ? SITE_URL : `${SITE_URL}${lang}/${path}`,
      alternates: alternates(path, lang),
      // Privacy policy (task 0017): personal data from one code constant, never the catalogs.
      controllerName: CONTROLLER_NAME,
      contactFallback: obfuscatedEmail(),
    },
  };
}

/** Render every page; returns output path (relative to `root`) → HTML. */
export function renderPages(root: string): Map<string, string> {
  const out = new Map<string, string>();
  const read = (template: string): string =>
    readFileSync(resolve(root, template), "utf8").replace(
      /<!-- Template \(task 0014\)[\s\S]*?-->/,
      `<!-- Generated from ${template} by build/i18nPages.ts – do not edit. -->`,
    );
  for (const page of LOCALIZED_PAGES) {
    const html = insertSiteChrome(read(page.template), page.slug);
    const all = LANGS.map((l) => templateLang(l, page.path));
    for (const [i, lang] of LANGS.entries()) {
      const self = all[i];
      if (self) out.set(localizedFile(lang, page), renderTemplate(html, self, all));
    }
  }
  for (const page of ROOT_PAGES) {
    const all = LANGS.map((l) => templateLang(l, null));
    out.set(page.out, renderTemplate(read(page.template), templateLang(FALLBACK_LANG, null), all));
  }
  return out;
}

function writePages(root: string): void {
  for (const [file, html] of renderPages(root)) {
    const path = resolve(root, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, html);
  }
}

/** Rollup inputs for every generated page (name → absolute path). */
export function pageInputs(root: string): Record<string, string> {
  const inputs: Record<string, string> = {};
  for (const page of ROOT_PAGES) inputs[page.out.replace(".html", "")] = resolve(root, page.out);
  for (const lang of LANGS) {
    for (const page of LOCALIZED_PAGES) {
      const file = localizedFile(lang, page);
      inputs[file.replace(".html", "").replace("/", "-")] = resolve(root, file);
    }
  }
  return inputs;
}

export function i18nPages(root: string): Plugin {
  const templates = [...LOCALIZED_PAGES, ...ROOT_PAGES].map((p) => resolve(root, p.template));
  return {
    name: "i18n-pages",
    config(_config, env) {
      // `vite preview` only serves dist/; nothing to generate.
      if (!env.isPreview) writePages(root);
    },
    configureServer(server) {
      server.watcher.add(templates);
      server.watcher.on("change", (file) => {
        if (!templates.includes(resolve(file))) return;
        try {
          writePages(root);
          server.ws.send({ type: "full-reload" });
        } catch (err) {
          server.config.logger.error(String(err));
        }
      });
    },
  };
}
