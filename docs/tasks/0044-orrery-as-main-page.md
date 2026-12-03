# 0044 – "Sun, Earth and Moon in 3D" becomes the main page

- **Status:** done
- **Phase:** 4 (follow-up of the orrery epic)
- **Depends on:** –
- **Estimate:** M

## Goal
A visitor who opens the site (or a language's start page `/{lang}/`) sees the
3D model "Sonne, Erde, Mond in 3D" / "Słońce, Ziemia i Księżyc w 3D" first,
not the moon path page (owner request, 2026-12-01).

## Context
- Today `/{lang}/index.html` is the moon path page (`path: ""` in
  `src/content/explainers.ts`); the orrery is `/{lang}/orrery.html`.
  `build/i18nPages.ts` (`fileOf`) maps `""` to `index.html`; the root
  `/index.html` redirects to `/{lang}/` (`src/pages/language-select/`), and
  `404.html` links to the start pages.
- The site has no users yet, so URLs can be renamed without redirects
  (CLAUDE.md, "English in code").
- References to `orrery.html` to update: `src/content/explainers.ts`,
  `src/pages/orrery/{page.html,main.ts}`, `vite.config.ts`,
  `build/i18nPages.ts` + `.test.ts`, `tests/e2e/{orrery,url-state,a11y,site,i18n}.spec.ts`,
  `tests/e2e/visual/orrery.spec.ts`, README, CLAUDE.md, and the moon path's
  own references to `/` / `index.html`.
- The orrery loads three.js (≈ 140 kB gzip, own chunk) and needs WebGL 2;
  without it the page shows a message. As the first page, that weight and
  that message are what every new visitor meets.

## Requirements
1. `/{lang}/` (index.html) is the orrery; the moon path page moves to
   `/{lang}/moon-path.html`. The site header lists the orrery first; the
   current page keeps `aria-current="page"`.
2. Root redirect, 404 page, hreflang / canonical links, Open Graph URLs and
   the page titles / descriptions of the start page fit the new layout.
3. The moon path page and the orrery keep their URL parameters (task 0010)
   on the new paths; old links to `/{lang}/orrery.html` need no redirect
   (no users yet – confirm with the owner, see open questions).
4. Without WebGL 2 the start page still helps the visitor: its message links
   to the other explainers (moon path, sunset).
5. Load time of the new start page measured (build size, first frame in the
   container with 4× CPU throttling) and noted; no regression for the moon
   path page.
6. E2E, a11y, URL-state and visual specs updated to the new paths; README
   and CLAUDE.md ("What this project is", target layout, URL state) updated.

## Out of scope
- The landing page with a contents index (task 0013, parked).
- Changes to the orrery's content or camera.

## Acceptance criteria
- [x] 1–6 done
- [x] `npm run check`, build, E2E green; baselines regenerated and reviewed
- [x] Texts and screenshots reviewed (all four languages, desktop and 360 px)
- [x] Docs updated (README / CLAUDE.md / Roadmap)

## Open questions
- Keep `orrery.html` as a redirect to `/{lang}/` for links shared so far, or
  drop it (no users yet)? Default: drop it.
- Should the start page open in the "whole system" view (as now) or straight
  on the ground at the visitor's place? Default: as now.

## Notes / log
- 2026-12-03 – done. Open questions answered with their defaults (owner had
  asked for the next task without objections): `orrery.html` is dropped, no
  redirect (no users yet); the start page opens in the "whole system" view
  as before.
- **Paths:** `src/content/explainers.ts` now lists the orrery first with
  `path: ""` (→ `/{lang}/index.html`), the moon path as `moon-path.html`,
  then sunset. Header nav order follows the registry; the site name link
  (`./`) now leads to the 3D model. Canonical, hreflang and `og:url` come
  from the registry path, so they follow (`build/i18nPages.test.ts` checks
  `/{lang}/` and `/{lang}/moon-path.html`). Root redirect and 404 already
  pointed to `/{lang}/` – unchanged. Page titles / descriptions of the
  orrery fit a start page as they are (no change).
- **No WebGL (req. 4):** `#noWebgl` is now a `<div>` with the old message,
  a new line `orrery.noWebglOthers` ("Diese Erklärseiten kommen ohne
  3D-Grafik aus:") and a list of links to every other explainer, generated
  from the registry (`otherExplainers()` in `build/siteChrome.ts`, template
  placeholder `<!-- other-explainers -->`). Links are 44 px tall. E2E checks
  the list, its size at 360 px and that the link works.
- **Load time (req. 5)**, `vite build`, `vite preview` in the cloud
  container, Chromium with CDP CPU throttling 4×, desktop 1280×900, 5 runs:
  - start page `de/`: first contentful paint 176–220 ms; first frame with
    the Earth map (`#sceneFig[data-ready]`) 1.39–1.49 s.
  - moon path `de/moon-path.html`: FCP 144–196 ms; sky figure drawn
    0.67–0.79 s. Its code is unchanged (only the nav order in its HTML), so
    no regression.
  - Sizes: three.js chunk 572 kB / 139 kB gzip, orrery main 50 kB / 20 kB
    gzip, `de/index.html` 23 kB / 6.3 kB gzip.
  The start page is about twice as slow to its full first frame as the moon
  path page – the price of three.js, accepted with the owner's request; the
  real-phone check (0038) covers how it feels on a phone.
- **Tests:** E2E specs moved to the new paths (moon path `…/moon-path.html`,
  orrery `…/`); nav order and keyboard test adapted (three tabs to
  "Sonnenuntergang"). One visual baseline changed: mobile
  `moon-path.spec.ts/page.png` (nav order in the header) – reviewed, only
  the header differs. E2E green with the pinned Chromium (343 passed, 5
  skipped as before).
- **Review (Workflow 7):** screenshots of the start page and the no-WebGL
  fallback in de / en / fr / pl at 1280 px and 360 px, root redirect
  (pl-PL → `/pl/`): nav order, current page underline, fallback text and
  links fine, no overflow. New strings read in all four languages (French
  narrow no-break space before the colon).
- Docs: CLAUDE.md (pages, registry, URL state), README, task 0013 (landing
  page now has to move the 3D model), 0038 and 0047 (paths).
- No new problems found; nothing added to the Roadmap.
