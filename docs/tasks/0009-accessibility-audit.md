# 0009 – Accessibility audit and fixes

- **Status:** todo
- **Phase:** 1
- **Depends on:** 0007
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

## Acceptance criteria
- [ ] axe checks green in CI
- [ ] Every control ≥ 44 px touch target (sunset chips)
- [ ] CSP and same-origin request check re-run on every page (E2E)
- [ ] Manual keyboard-only walkthrough documented in Notes
- [ ] Screen reader spot check (VoiceOver or NVDA) documented in Notes
