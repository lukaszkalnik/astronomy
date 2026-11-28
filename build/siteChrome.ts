/**
 * Shared site header (with the navigation of all explainers) and footer
 * (task 0008), as static template markup. build/i18nPages.ts puts them in
 * place of the `<!-- site-header -->` / `<!-- site-footer -->` placeholders
 * before the messages are filled, so all text comes from the catalogs via
 * data-i18n markers. Built only from code constants (no outside data).
 * Styles: src/styles/site.css (tokens only, so each page keeps its look).
 */
import { EXPLAINERS, type Explainer } from "../src/content/explainers.ts";
import { escapeHtml } from "../src/i18n/template.ts";

/** Source code of the site. */
export const REPO_URL = "https://github.com/lukaszkalnik/astronomy";

/** Link to an explainer from another page of the same language folder. */
export const explainerHref = (e: Explainer): string => (e.path === "" ? "./" : e.path);

export function siteHeader(current: Explainer["slug"] | null): string {
  const items = EXPLAINERS.map((e) => {
    const cur = e.slug === current ? ' aria-current="page"' : "";
    return `<li><a href="${escapeHtml(explainerHref(e))}"${cur} data-i18n="${e.navKey}"></a></li>`;
  });
  return `<header class="site-header">
      <div class="site-bar">
        <a class="site-name" href="./" data-i18n="common.siteName"></a>
        <nav class="site-nav" data-i18n-aria-label="common.navLabel">
          <ul>
            ${items.join("\n            ")}
          </ul>
        </nav>
      </div>
    </header>`;
}

export function siteFooter(): string {
  return `<footer class="site-footer">
      <div class="site-bar">
        <p data-i18n="common.footerAbout"></p>
        <p><a href="${REPO_URL}" data-i18n="common.footerSource"></a></p>
      </div>
    </footer>`;
}

/** Replace the chrome placeholders of a page template. */
export function insertSiteChrome(html: string, current: Explainer["slug"] | null): string {
  return html
    .replace("<!-- site-header -->", siteHeader(current))
    .replace("<!-- site-footer -->", siteFooter());
}
