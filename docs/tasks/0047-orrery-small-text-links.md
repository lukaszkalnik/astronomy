# 0047 – 44 px touch targets for text links on the explainer pages

- **Status:** done
- **Phase:** 1
- **Depends on:** 0009
- **Estimate:** S

## Goal
Every link inside `<main>` of an explainer page is at least 44 px tall to
tap (CLAUDE.md "Mobile-first: touch targets ≥ 44 px"), and the E2E check
proves it for links too, not only for buttons and inputs.

## Context
- Found in task 0017 (2026-12-02): extending the 44 px check in
  `tests/e2e/site.spec.ts` ("every control is at least 44 px") from
  `button, input, select, [tabindex=0]` to `main a` failed on
  `pl/` (the 3D model since task 0044; desktop and Pixel 7): the "things to try" links
  `orrery.tryYearLink` / `orrery.tryNodesLink` (`<p class="more"><a …>` in
  `src/pages/orrery/page.html`) are 266×39 and 241×39 px.
- The moon path and sunset pages passed with `main a` included at the time.
- WCAG 2.5.8 (AA) needs only 24 px and exempts links in running text, so axe
  is clean; the site's own rule is stricter.
- 0017 applies the link check to the privacy page only (site.spec.ts, see
  the comment there).

## Requirements
1. `.more a` on the orrery page (and any other block-level link in `main`
   that fails) gets `display: inline-flex; align-items: center;
   min-height: var(--tap)` or equivalent.
2. `site.spec.ts` checks `main a` on every page (remove the privacy-only
   condition).
3. Regenerate the affected `@visual` baselines (if any) and look at them.

## Out of scope
Links inside sentences (inline in running text) – exempt by WCAG 2.5.8;
if one fails the check, exclude inline links by selector with a reason.

## Acceptance criteria
- [x] The orrery's "more" links are ≥ 44 px tall
- [x] `site.spec.ts` checks links on every page, green on desktop and mobile
- [x] Screenshots reviewed at 360 px (pl, fr)
- [x] `npm run check` green; E2E green
- [x] Docs updated (Roadmap)

## Notes / log
- 2026-12-02 – Created from task 0017 (Workflow 9).
- 2026-12-05 – Done. `.tour .more a` is `inline-flex`, `min-height:
  var(--tap)` (now 290×44 at 360 px, 339×44 on desktop; the link text still
  wraps to two lines). `site.spec.ts` checks `main a` on every page; a link
  inside a sentence (its parent holds more text than the link) is exempt as
  in WCAG 2.5.8 – this exempts the sunset page's "3D model" link in
  `sunset.seasonText`. Verified the check fails without the CSS (266×39,
  241×39).
- Found and fixed on the way: the orrery's "Moon path" link
  (`orrery.tryNodesLink`) still pointed to `./` – since task 0044 that is the
  3D page itself – now `moon-path.html`. New test in `site.spec.ts`: no
  content link outside a `<nav>` points to its own page (fails on the old
  link; the privacy page's language list is a nav and may name itself).
- Review: screenshots of the "things to try" cards in pl and fr at 360 px
  and 1280 px – links 44 px tall, no overlap. No visual baseline changed;
  full E2E (incl. `@visual`) green, 5 skips are the intended desktop/touch
  splits in `orrery.spec.ts`.
- CI on the pushed head failed on a sunset `@visual` shot this task does not
  touch – flaky since 0052 (label spots depend on frame history). Tracked
  as **0055**, top of the Roadmap (blocker).
