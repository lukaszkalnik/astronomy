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

/**
 * Links to every explainer but `current` (task 0044): the start page's
 * fallback without WebGL points to the pages that work without 3D.
 */
export function otherExplainers(current: Explainer["slug"] | null): string {
  const items = EXPLAINERS.filter((e) => e.slug !== current).map(
    (e) => `<li><a href="${escapeHtml(explainerHref(e))}" data-i18n="${e.navKey}"></a></li>`,
  );
  return `<ul class="other-explainers">
                ${items.join("\n                ")}
              </ul>`;
}

/** Pages of the site that are not explainers (linked from the footer, task 0017). */
export type InfoPage = "privacy";

/** File of the privacy policy below each language folder. */
export const PRIVACY_PATH = "privacy.html";

export function siteFooter(current: InfoPage | null = null): string {
  const cur = current === "privacy" ? ' aria-current="page"' : "";
  return `<footer class="site-footer">
      <div class="site-bar">
        <p data-i18n="common.footerAbout"></p>
        <ul class="site-footer-links">
          <li><a href="${PRIVACY_PATH}"${cur} data-i18n="common.footerPrivacy"></a></li>
          <li><a href="${REPO_URL}" data-i18n="common.footerSource"></a></li>
        </ul>
      </div>
    </footer>`;
}

/** Replace the chrome placeholders of a page template. */
export function insertSiteChrome(
  html: string,
  current: Explainer["slug"] | InfoPage | null,
): string {
  const info = current === "privacy" ? current : null;
  return html
    .replace("<!-- site-header -->", siteHeader(current === "privacy" ? null : current))
    .replace("<!-- other-explainers -->", otherExplainers(current === "privacy" ? null : current))
    .replace("<!-- site-footer -->", siteFooter(info));
}
