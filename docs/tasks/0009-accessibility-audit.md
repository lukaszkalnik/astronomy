# 0009 – Accessibility audit and fixes

- **Status:** in progress (paused for 0035)
- **Phase:** 1
- **Depends on:** 0007, 0035
- **Estimate:** M

## Goal
Both pages meet WCAG 2.2 AA where reasonably possible for interactive figures.

## Requirements
1. Add `@axe-core/playwright` checks to the E2E suite; zero serious/critical
   violations.
2. Keyboard: all controls reachable in logical order; draggable figures
   (orbit, sky globe, year chart click) have a keyboard alternative (arrow keys
   or an equivalent slider).
3. Figures: `aria-label` reflects the current state (e.g. "Mond 34° hoch im
   Südosten, Vollmond"), or a visually hidden live text summary
   (`aria-live="polite"`, throttled).
4. Contrast AA for all text including chart labels; check muted greys.
5. `lang="de"` and heading hierarchy correct; links have descriptive text.
6. Works at 200 % zoom without loss of content.
7. **Touch targets (from 0008/0023):** the sunset chips (season, place,
   play/again, zoom buttons "Erde im All" / "Dein Himmel" from task 0031, "Link zu dieser Ansicht kopieren" from task 0010) are ~25 px tall – make them ≥ 44 px without losing the page's
   look; check all other controls too.
8. **Security re-check (from 0016):** CSP `<meta>` present on every page with
   no violations; Playwright request log shows only same-origin requests;
   `aria-live` summaries are set via `textContent` (no HTML strings).

9. **Layout leftover from 0035:** on desktop the sunset sphere panel (with
   its legend, glossary and three sections) is much taller than the controls
   panel beside it, leaving a gap before the race. Check it together with
   the 200 % zoom check; options: explanations in a full-width row under
   `.stage`, or the glossary in two columns. Also check that the new heading
   structure (sunset: h1 → h2 panels / "Die Rechnung dahinter" /
   "Wie genau ist das?" → h3; moon path: h1 → h2) passes axe `heading-order`.

## Acceptance criteria
- [ ] axe checks green in CI
- [ ] Every control ≥ 44 px touch target (sunset chips)
- [ ] CSP and same-origin request check re-run on every page (E2E)
- [ ] Manual keyboard-only walkthrough documented in Notes
- [ ] Screen reader spot check (VoiceOver or NVDA) documented in Notes

## Notes / log
- 2026-11-29: started, then paused for task 0035 (owner request), so the
  audit checks the final text structure.
- Dependency added: `@axe-core/playwright` 4.14.0 (dev only; MPL-2.0; no
  install scripts in the lockfile; pulls `axe-core` 4.14.1; `npm audit`
  clean). Chosen over 4.14.1, which was only five days old.
- First axe run (desktop; draft spec not committed because it fails):
  `AxeBuilder.withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa",
  "best-practice"])` on `{de,en,fr,pl}/` and `/sunset.html` (reduced motion,
  after `document.fonts.ready`), `404.html`, and the root page with
  JavaScript disabled (`<noscript>` language list).
  - Moon path (4 languages) and 404: no violations.
  - Sunset (4 languages): **critical `label`** – the latitude slider `#lat`
    has no label (its text is a `<span>` in `.ctl-lbl`; use a `<label for>`).
  - Root page without JS: test timed out (`frame.evaluate`) – check the
    `<noscript>` page and the test, not yet analysed.
- Found while reading the code: `404.html` has no CSP `<meta>` (Req. 8);
  the sunset `#horizon` canvas has neither `role="img"` nor `aria-label`;
  `#orbit` has an `aria-label` but no role (keyboard alternative: make it a
  `role="slider"` with arrow keys, or rely on the season chips); the sky
  canvas drag has no keyboard alternative yet. Moon path year/cycle clicks
  have equivalent controls (day-of-year slider, date input).
