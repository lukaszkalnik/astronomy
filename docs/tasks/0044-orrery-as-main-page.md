# 0044 – "Sun, Earth and Moon in 3D" becomes the main page

- **Status:** todo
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
- [ ] 1–6 done
- [ ] `npm run check`, build, E2E green; baselines regenerated and reviewed
- [ ] Texts and screenshots reviewed (all four languages, desktop and 360 px)
- [ ] Docs updated (README / CLAUDE.md / Roadmap)

## Open questions
- Keep `orrery.html` as a redirect to `/{lang}/` for links shared so far, or
  drop it (no users yet)? Default: drop it.
- Should the start page open in the "whole system" view (as now) or straight
  on the ground at the visitor's place? Default: as now.

## Notes / log
