# 0047 – 44 px touch targets for text links on the explainer pages

- **Status:** todo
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
- [ ] The orrery's "more" links are ≥ 44 px tall
- [ ] `site.spec.ts` checks links on every page, green on desktop and mobile
- [ ] Screenshots reviewed at 360 px (pl, fr)
- [ ] `npm run check` green; E2E green
- [ ] Docs updated (Roadmap)

## Notes / log
- 2026-12-02 – Created from task 0017 (Workflow 9).
