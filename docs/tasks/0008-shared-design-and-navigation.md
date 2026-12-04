# 0008 – Shared design tokens, base styles and site navigation

- **Status:** done
- **Phase:** 1
- **Depends on:** 0002, 0003
- **Estimate:** M

> **Superseded in part by task 0045 (2026-12-04):** the two looks described
> below are gone. The sunset page now uses the shared token defaults (night
> blue, Outfit + Inter) and the shared components in
> `src/styles/components.css`; Bodoni Moda, IBM Plex and the "Heading Dash"
> alias were removed. The text below is the record of 0008 as done.

## Goal
The pages feel like one site: shared base styles, consistent navigation,
common footer – while each explainer may keep its own character.

## Context
The pages use different design languages today: Mondbahn (Outfit + Inter,
night blue / moon silver / sun coral) and Sonnenuntergang (Bodoni Moda + IBM
Plex, ink / brass / ivory). Cross-links are ad hoc (a link in the Mondbahn
header, a "back" link on the sunset page).

## Requirements
1. `src/styles/base.css`: reset, box-sizing, focus styles, form control base,
   spacing scale, breakpoints – imported by every page.
2. `src/styles/tokens.css`: shared semantic token **names** (`--bg`,
   `--surface`, `--text`, `--text-muted`, `--accent`, `--sun`, `--moon`,
   `--line`, `--font-display`, `--font-body`). **Each page keeps its own look**
   (decided): Mondbahn maps the tokens to night blue / moon silver / sun coral
   with Outfit + Inter, Sonnenuntergang to ink / brass / ivory with Bodoni Moda +
   IBM Plex. Shared components (header, footer) use only the tokens, so they
   adopt each page's style automatically.
3. Shared header/nav component (plain TS that renders into a `<nav>` or static
   markup) listing all explainers, marking the current one; shared footer with
   accuracy note and source/repo link.
4. Fonts: keep each page's fonts; load only the fonts a page uses. Since 0017
   the fonts are self-hosted in `src/styles/fonts.css` (+ `fonts/*.woff2`),
   one shared stylesheet linked by both pages; browsers only download faces a
   page actually uses. Move/split it into the shared styles structure here
   (e.g. per-page font CSS) and keep the greek subset for IBM Plex Sans/Inter.
5. **Security (from 0016):** header/nav/footer are built from constants with
   DOM builders (no `innerHTML` with data). External links (e.g. repo link)
   use `rel="noopener noreferrer"` if they open in a new tab. Fonts stay
   same-origin (`font-src 'self'` in the CSP from 0002/0003); no CDN.

6. **Sunset H1 em dash (from 0003):** in "Nicht die Sonne wird langsamer —
   *die Bahn wird flacher*" the em dash is invisible – Bodoni Moda draws it
   as a hairline that disappears at 30–60 px on the dark background (the
   glyph exists; not a font-subset problem). Make it visible, e.g. set the
   dash in a `<span class="dash">` with a heavier weight / the body font, or
   draw it with a border; choose with the owner's screenshot review. Check
   other Bodoni headings for the same hairline issue.

## Out of scope
Rewriting page content.

## Acceptance criteria
- [x] Both pages use base + tokens; no duplicated reset/control CSS
- [x] Navigation works on mobile and with keyboard
- [x] No third-party requests (Playwright request log); no CSP violations
- [x] Pages look unchanged apart from the new header/footer and the visible
      em dash in the sunset H1
- [x] Screenshots reviewed (owner delegated the review to Claude, see 0023:
      full-page baselines desktop + 360 px, de/en/fr/pl headers)

## Open questions
- None. Decided: keep the two distinct styles for now; revisit unification
  later as a separate task if wanted.

## Notes / log
- **Styles:** `src/styles/tokens.css` (token names + neutral night-sky
  defaults, spacing scale, `--gutter`, `--content-max`, `--tap`, breakpoint
  values as a comment – custom properties cannot be used in `@media`),
  `base.css` (imports tokens; reset, `:focus-visible`, control font, reduced
  motion), `site.css` (header/nav/footer, tokens only). Each page's
  `style.css` `@import`s them and its fonts, then maps the tokens in `:root`.
  The moon path uses the defaults; sunset maps ink→`--bg`, ink-2→`--surface`,
  ivory→`--text`, ivory-dim→`--text-muted`, brass→`--accent`,
  brass-dim→`--accent-dim` (theme.ts reads the new names; its TS keys stayed).
  The 404/root page uses base + defaults too.
- **Fonts:** `src/styles/fonts.css` split into one file per family in
  `src/styles/fonts/` (rules unchanged, incl. greek subsets of Inter and IBM
  Plex Sans). Moon path imports Outfit + Inter, sunset Bodoni + Plex Sans/Mono,
  404 links Outfit + Inter. The language root page loads no fonts (it
  redirects at once; font downloads were aborted and failed the E2E).
- **Header/nav/footer:** static markup generated at build time
  (`build/siteChrome.ts`, placeholders `<!-- site-header -->` /
  `<!-- site-footer -->` in the templates) from the new registry
  `src/content/explainers.ts`, which also drives `LOCALIZED_PAGES` – 0013 adds
  topic/thumbnail/description to it. No JS, no `innerHTML`; text via
  data-i18n markers (new `common.nav*`, `common.footer*` keys in de/en/fr/pl).
  The current page has `aria-current="page"` (accent underline, not colour
  alone); links are ≥ 44 px tall. The site name links to `./` (today the moon
  path; the landing page after 0013). Repo link: same tab, so no
  `target`/`rel` needed.
- **Removed ad-hoc cross-links** (moon path "Warum dauern Sonnenuntergänge …→",
  sunset "← Mondbahn am Himmel"; keys `moonPath.linkSunset`, `sunset.back`):
  the nav replaces them. The sunset page's own accuracy note (former
  `<footer>`) is now `<p class="fineprint">` inside `<main>`, so each page has
  one banner and one contentinfo landmark; the page intros moved into `<main>`.
- **Em dash (req. 6):** solved without markup or catalog changes: a
  `@font-face` alias "Heading Dash" with `unicode-range: U+2014` maps the em
  dash to IBM Plex Sans (already loaded for the body). `--font-display` on the
  sunset page starts with it, so every Bodoni text (H1, prose h3, factor)
  gets a visible dash. Other Bodoni headings currently contain no dash.
- **Bug found by the change:** `render/chartAxes.ts` used `var(--acc)`;
  renamed to `var(--accent)`. A script compared every `var()` in CSS/TS with
  the defined properties – none missing.
- **Visual baselines:** regenerated. Element screenshots of the figures
  changed only by sub-pixel position (header added above them): comparing the
  old and new build showed the sunset canvases pixel-identical
  (`toDataURL`) and the moon path SVG markup identical except the live-clock
  positions (differences of 1e-4 px). Full-page shots show only the header,
  footer, removed cross-links and the visible dash.
- **Tests:** `tests/e2e/site.spec.ts` (nav lists + marks current page, one
  banner/contentinfo, repo link, keyboard navigation, 44 px links at 360 px,
  only same-origin requests, `securitypolicyviolation` listener);
  `build/i18nPages.test.ts` checks header/footer on every generated page.
- **Leftover for 0009:** the sunset chips are ~25 px tall (below 44 px touch
  target) – unchanged here because the look must not change.
- **Content gap noticed (owner question):** the sunset prose uses `A` in
  `sin γ = cos φ · sin A / cos δ` without defining it (sunset azimuth from
  north, cos A = sin δ / cos φ). Small content follow-up, not in this task.
