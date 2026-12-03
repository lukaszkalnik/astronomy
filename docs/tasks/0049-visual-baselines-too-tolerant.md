# 0049 – Visual baselines miss label and nav changes (tolerance too loose)

- **Status:** todo
- **Phase:** 1 (quality)
- **Depends on:** 0019
- **Estimate:** S–M

## Goal
The `@visual` screenshot tests catch changes of small text (figure labels,
header nav), so a stale baseline can no longer pass CI unnoticed.

## Context
Found in task 0046 (2026-12-03): regenerating every baseline with
`--update-snapshots=all` showed several baselines that no longer matched
the pages but had passed CI for days:
- `scene-surface-*.png` (desktop and mobile) still had the repeated "30°"
  degree labels that task 0043 removed (up to 0.27 % of pixels differ);
- `moon-path.spec.ts/page.png` and `sunset.spec.ts/page.png` (desktop)
  still showed the header nav in the order before task 0044
  ("Mondbahn" first instead of "Sonne, Erde, Mond").
Both passed `toHaveScreenshot` with `maxDiffPixelRatio: 0.0005` and
`threshold: 0.2` (playwright.config.ts): thin grey or light text on the
dark figures differs by less than the per-pixel colour threshold 0.2 for
most of its pixels, so only a few hundred pixels count as different.
0046 regenerated these baselines (they now match the pages); the gap in
the check itself is still open.

## Requirements
1. Find a tolerance that fails on a removed or moved figure label / nav
   item and still passes the antialiasing noise between this container and
   CI (task 0019 notes: 0.14 % cyan/rose swap). Options: a lower per-pixel
   `threshold` (e.g. 0.1), element screenshots of the label layer
   (`#figLabels`) or the header, or a DOM check of the shown labels next to
   the screenshot.
2. Prove it: a deliberate label change (e.g. one extra degree label) makes
   the visual test fail; the unchanged pages pass in CI three runs in a row.

## Out of scope
- New screenshots of other figures.

## Acceptance criteria
- [ ] A changed label / nav order fails the visual test (shown once, then reverted)
- [ ] CI green on three consecutive runs
- [ ] task 0019 notes and CLAUDE.md "Visual regression" updated

## Notes / log
- Created in task 0046.
