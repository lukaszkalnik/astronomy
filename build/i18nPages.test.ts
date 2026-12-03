import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { LANGS } from "../src/i18n/locales";
import { EXPLAINERS } from "../src/content/explainers";
import { LOCALIZED_PAGES, pageInputs, renderPages, SITE_URL } from "./i18nPages";
import { REPO_URL } from "./siteChrome";
import { CONTROLLER_NAME, contactEmail, obfuscatedEmail } from "../src/content/contact";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const pages = renderPages(ROOT);

const page = (file: string): string => {
  const html = pages.get(file);
  if (html === undefined) throw new Error(`${file} not generated`);
  return html;
};

describe("generated pages", () => {
  it("are the language root, 404 and four pages per language", () => {
    expect([...pages.keys()].sort()).toEqual(
      [
        "404.html",
        "index.html",
        ...LANGS.flatMap((l) => [
          `${l}/index.html`,
          `${l}/moon-path.html`,
          `${l}/sunset.html`,
          `${l}/privacy.html`,
        ]),
      ].sort(),
    );
    expect(Object.keys(pageInputs(ROOT))).toHaveLength(pages.size);
  });

  it("have no unfilled markers or variables", () => {
    for (const [file, html] of pages) {
      expect(html, file).not.toMatch(/\{\{|\}\}/);
      expect(html, file).not.toMatch(/data-i18n="[^"]*"[^>]*>\s*<\//);
      expect(html, file).not.toMatch(/<!-- (\/)?each-lang/);
      expect(html, file).not.toMatch(/Template \(task 0014\)/);
    }
  });

  it("set lang, og:locale, canonical and hreflang alternates", () => {
    const pl = page("pl/sunset.html");
    expect(pl).toMatch(/<html lang="pl">/);
    expect(pl).toContain('<meta property="og:locale" content="pl_PL" />');
    expect(pl).toContain(`<link rel="canonical" href="${SITE_URL}pl/sunset.html" />`);
    for (const l of LANGS) {
      expect(pl).toContain(`hreflang="${l}" href="${SITE_URL}${l}/sunset.html"`);
    }
    expect(pl).toContain(`hreflang="x-default" href="${SITE_URL}en/sunset.html"`);
    expect(pl.match(/og:locale:alternate/g)).toHaveLength(3);
    expect(page("en/index.html")).toContain(`<link rel="canonical" href="${SITE_URL}en/" />`);
  });

  it("are written in their language", () => {
    expect(page("de/moon-path.html")).toContain(
      '<title data-i18n="moonPath.title">Mondbahn am Himmel</title>',
    );
    expect(page("en/moon-path.html")).toContain(">How high is the Moon today?</h1>");
    expect(page("fr/sunset.html")).toContain("<em>c’est sa course qui s’aplatit</em>");
    expect(page("pl/sunset.html")).toContain(">Kolonia</button>");
  });

  it("root and 404 list every language", () => {
    const root = page("index.html");
    expect(root).toMatch(/<html lang="en">/);
    for (const l of LANGS) {
      expect(root).toMatch(new RegExp(`<a\\s+href="${l}/"\\s+lang="${l}"\\s+hreflang="${l}"`));
    }
    const notFound = page("404.html");
    expect(notFound.match(/<section lang="/g)).toHaveLength(LANGS.length);
    expect(notFound).toContain("Nie znaleziono strony");
    expect(notFound).toContain('href="%BASE_URL%fr/"');
  });

  it("every explainer page has the shared header and footer, marking itself (task 0008)", () => {
    expect(LOCALIZED_PAGES.map((p) => p.slug)).toEqual([
      ...EXPLAINERS.map((e) => e.slug),
      "privacy",
    ]);
    for (const lang of LANGS) {
      for (const e of EXPLAINERS) {
        const html = page(`${lang}/${e.path || "index.html"}`);
        expect(html).not.toContain("<!-- site-");
        expect(html.match(/<header class="site-header">/g)).toHaveLength(1);
        expect(html.match(/<footer class="site-footer">/g)).toHaveLength(1);
        expect(html.match(/aria-current="page"/g)).toHaveLength(1);
        expect(html).toMatch(new RegExp(`aria-current="page" data-i18n="${e.navKey}"`));
        expect(html).toContain(`href="${REPO_URL}"`);
      }
    }
    expect(page("pl/sunset.html")).toContain(
      '<a href="sunset.html" aria-current="page" data-i18n="common.navSunset">Zachód słońca</a>',
    );
    expect(page("fr/index.html")).toContain('aria-label="Explications"');
  });

  it("the start page is the 3D model; its no-WebGL fallback links the other explainers (task 0044)", () => {
    expect(EXPLAINERS[0]).toMatchObject({ slug: "orrery", path: "" });
    for (const lang of LANGS) {
      const start = page(`${lang}/index.html`);
      expect(start).toContain('<title data-i18n="orrery.title">');
      expect(start).toContain(`<link rel="canonical" href="${SITE_URL}${lang}/" />`);
      expect(start).toContain(`<meta property="og:url" content="${SITE_URL}${lang}/" />`);
      const fallback = /<div class="no-webgl"[\s\S]*?<\/div>/.exec(start)?.[0] ?? "";
      expect(fallback).toContain('<a href="moon-path.html" data-i18n="common.navMoonPath">');
      expect(fallback).toContain('<a href="sunset.html" data-i18n="common.navSunset">');
      expect(fallback).not.toContain('href="./"');
      expect(page(`${lang}/moon-path.html`)).toContain(
        `<link rel="canonical" href="${SITE_URL}${lang}/moon-path.html" />`,
      );
    }
  });

  it("every page of a language links the privacy policy in its footer (task 0017)", () => {
    for (const lang of LANGS) {
      for (const file of ["index.html", "moon-path.html", "sunset.html", "privacy.html"]) {
        expect(page(`${lang}/${file}`), `${lang}/${file}`).toMatch(
          /<a href="privacy\.html"( aria-current="page")? data-i18n="common\.footerPrivacy">/,
        );
      }
      const privacy = page(`${lang}/privacy.html`);
      expect(privacy).toContain('aria-current="page" data-i18n="common.footerPrivacy"');
      // Not an explainer: no current entry in the site navigation.
      expect(privacy.match(/aria-current="page"/g)).toHaveLength(1);
      expect(privacy).toContain('<meta name="robots" content="noindex" />');
      expect(privacy).toContain(`<link rel="canonical" href="${SITE_URL}${lang}/privacy.html" />`);
    }
    expect(page("de/privacy.html")).toContain(">Datenschutzerklärung</h1>");
    expect(page("pl/privacy.html")).toContain(">Polityka prywatności</h1>");
  });

  it("the privacy policy names the controller and hides the e-mail from scrapers (req. 3a)", () => {
    for (const lang of LANGS) {
      const privacy = page(`${lang}/privacy.html`);
      expect(privacy).toContain(CONTROLLER_NAME);
      expect(privacy).toContain(obfuscatedEmail());
    }
    for (const [file, html] of pages) {
      expect(html, file).not.toContain(contactEmail());
      expect(html, file).not.toMatch(/mailto:/);
    }
  });
});
