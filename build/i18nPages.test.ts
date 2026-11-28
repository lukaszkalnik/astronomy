import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { LANGS } from "../src/i18n/locales";
import { pageInputs, renderPages, SITE_URL } from "./i18nPages";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const pages = renderPages(ROOT);

const page = (file: string): string => {
  const html = pages.get(file);
  if (html === undefined) throw new Error(`${file} not generated`);
  return html;
};

describe("generated pages", () => {
  it("are the language root, 404 and two pages per language", () => {
    expect([...pages.keys()].sort()).toEqual(
      [
        "404.html",
        "index.html",
        ...LANGS.flatMap((l) => [`${l}/index.html`, `${l}/sunset.html`]),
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
    expect(page("de/index.html")).toContain(
      '<title data-i18n="moonPath.title">Mondbahn am Himmel</title>',
    );
    expect(page("en/index.html")).toContain(">How high is the Moon today?</h1>");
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
});
