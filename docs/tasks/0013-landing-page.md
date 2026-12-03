# 0013 – Landing page with contents index

- **Status:** parked – resume when the site header nav can no longer show all explainers (owner decision, 2026-11-29)
- **Phase:** 1
- **Depends on:** 0002, 0003 (ideally together with 0008)
- **Estimate:** M

## Goal
A start page for the physics & astronomy site that introduces it and lists all
explainers as cards, each with a small thumbnail and a very short description.

## Context
Since task 0044 `/{lang}/` (index.html) is the 3D model "Sonne, Erde, Mond in
3D"; the moon path is `/{lang}/moon-path.html`. The pages link to each other
through the site header. There is no site-level entry point, title or branding.

## Requirements
1. **URLs** (since 0014 every page lives below `/{lang}/`; the site root only
   redirects to a language – see `build/i18nPages.ts`): the landing page becomes
   `/{lang}/index.html`, and the 3D model (start page since task 0044) moves
   to its own file – the owner decides whether the landing page or the 3D
   model stays the start page. Originally planned as: the landing page becomes `index.html` (site root). Mondbahn moves to
   `moon-path/index.html` (→ `/moon-path/`), Sonnenuntergang to
   `sunset/index.html` (→ `/sunset/`). No redirects needed: the site has no
   users yet, so old URLs (`sunset.html`) may simply go away.
2. **Content:**
   - site title **"Everyday Astronomy Page"** + one-sentence intro (wording in
     all languages via 0014; localized site names, see 0014 req. 5)
   - contents index as a responsive card grid (1 column on 360 px, 2–3 on desktop)
   - each card: thumbnail (16:10, ~320×200 CSS px), title, description of
     **max. ~120 characters / one sentence**, whole card is one link
   - optional grouping by topic (Astronomie / Physik) once there are physics pages
   - footer with accuracy/about note and repo link
3. **Single source of truth for the index:** a typed registry
   `src/content/explainers.ts`:
   ```ts
   type Explainer = {
     slug: "moon-path" | "sunset";
     topic: "astronomy" | "physics";
     thumbnail: string;            // path to image asset
     titleKey: MessageKey;         // i18n keys (0014); plain strings before 0014
     descriptionKey: MessageKey;
   };
   ```
   The landing page cards and the shared navigation (0008) are both rendered from it.
   A unit test ensures every registry entry has an existing page, thumbnail and
   texts in all locales.
4. **Thumbnails:**
   - generated, not hand-made: `npm run thumbnails` runs a Playwright script that
     opens each page in a fixed, attractive state (fixed clock, fixed location,
     animation paused), screenshots the main figure and writes
     `src/assets/thumbnails/<slug>.webp` (640×400 for 2× displays, < 40 KB each)
   - committed to the repo (not generated in CI) so builds stay deterministic
   - `<img>` with `width`/`height`, `loading="lazy"` and a meaningful `alt`
5. Landing page uses shared base styles/tokens (0008); fast: no JS required to
   render the index (static HTML generated from the registry at build time, or
   a tiny module – decide in implementation, prefer static).
6. SEO/sharing: `<title>`, meta description, Open Graph image (can reuse a
   thumbnail collage or the first thumbnail).

## Out of scope
New explainers; localization itself (0014) – but no hard-coded strings that
would block it.

## Acceptance criteria
- [ ] Landing page lists both explainers with thumbnail + short description
- [ ] Cards work with keyboard, have visible focus, pass axe checks
- [ ] Adding a third explainer requires only a registry entry, a page and a
      thumbnail run (documented in CLAUDE.md)
- [ ] E2E: landing page loads, each card link opens the right page
- [ ] Looks good at 360 px and 1280 px (screenshots reviewed by owner)

## Open questions
- None. Decided: explainer pages keep their distinct styles (see 0008); the
  landing page gets its own neutral style (dark night-sky base, shared tokens)
  in which both thumbnails look at home.

## Notes / log
- 2026-11-29 – Parked (owner decision): with two explainers the header nav
  is enough. Resume when the nav can no longer show all explainers (e.g. it
  no longer fits on one line at 360 px); the orrery epic (0025–0030) may be
  what triggers it.
- 2026-11-29 – Trigger reached with task 0025: with the third explainer
  ("Sonne, Erde, Mond" / "Słońce, Ziemia, Księżyc") the header nav wraps to
  a second row at 360 px in all four languages. All links stay visible,
  ≥ 44 px and inside the width, so nothing is broken. Owner to decide whether
  to resume this task now or after the orrery epic.
- 2026-12-02 – From 0017: the landing page uses the site footer
  (`<!-- site-footer -->`), which links the privacy policy
  (`/{lang}/privacy.html`); if the landing page lives at the site root
  (outside a language folder), the footer's relative `privacy.html` link
  must point into a language folder.
