# 0050 – Visual baselines miss label and nav changes (tolerance too loose)

- **Status:** done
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
- [x] A changed label / nav order fails the visual test (shown once, then reverted)
- [x] CI green on three consecutive runs
- [x] task 0019 notes and CLAUDE.md "Visual regression" updated

## Notes / log
- Created in task 0046.
- 2026-12-03 – Implemented.
  - **Measured first** (experiment config with `maxDiffPixels: 0` and
    `threshold` 0.2 / 0.1 / 0.05 / 0, against the committed baselines, in the
    cloud container with the pinned Chromium):
    - Unchanged pages: 0 differing pixels at 0.2 and 0.1 in all 52 shots;
      6 px at 0.05 (desktop moon-path year figure); at 0 five shots differ
      (up to 25 % of a night sky by one colour level) – so the per-pixel
      threshold must stay ≥ 0.1.
    - **The per-pixel threshold was not the problem.** With one extra degree
      label per circle (`labelSpots.ts`: `far ? [first, far] :
      inView.slice(0, 2)`) and the header nav reversed (`siteChrome.ts`), the
      differing pixels hardly change between 0.2 and 0.05 (desktop
      surface-wide 29 → 35 px, surface-day 317 → 345 px, moon-path full page
      590 → 842 px). Thin light text on a dark sky differs strongly in its
      few pixels. The gap was the *ratio*: `maxDiffPixelRatio: 0.0005` allows
      ~350 px of a 1152 × 603 figure, one "30°" label is ~30 px.
  - **Fix:** `maxDiffPixels: 10` (absolute) instead of the ratio,
    `threshold: 0.2` kept (`playwright.config.ts`). The smallest label
    change measured (29 px) fails.
  - **CI was not pixel-identical to the container** (first push, run
    47219789248): 8 shots failed by 78–526 px – the moon-path SVG figures
    and all full pages, always on text edges (HTML / SVG text; canvas and
    WebGL shots matched exactly). Cause: Chromium takes hinting and
    antialiasing from fontconfig, and the cloud container's image assigns
    unhinted greyscale text (`/etc/fonts/conf.d/12-unhinted-grayscale.conf`)
    while the GitHub runner uses its defaults. The old ratio had hidden this.
    - Tried `--font-render-hinting=none`: changes text metrics everywhere
      (page heights shift, 42 of 52 shots differ) – dropped.
    - **Fix:** `tests/e2e/fonts.conf` (includes `/etc/fonts/fonts.conf`,
      then assigns the container's settings: antialias, no hinting, no
      subpixel), given to the browser with `FONTCONFIG_FILE` in the launch
      `env` (`playwright.config.ts`). Checked that Chromium reads it (a
      no-antialias variant changed the moon-path shots locally). Next CI
      run: only the mobile moon-path full page differed, 45 px, all on
      "Köln" in the place `<select>` (Inter, the self-hosted font, on both).
    - The two full-page shots get `maxDiffPixels: 100` (`FULL_PAGE` in
      `tests/e2e/visual/visual.ts`); the nav reversal is 507–1 189 px there,
      so it still fails. Figures keep 10 px.
  - **DOM check next to the screenshot:** `expectFigureLabels(page,
    { desktop, mobile })` in `tests/e2e/visual/visual.ts` compares the keys
    of the shown orrery labels (`#figLabels .fig-label:not(.off)`,
    `data-label`) per project; all 7 orrery shots use it. A label that
    appears or disappears fails with a readable diff (`+ "grid.30.90"`)
    before the screenshot is taken. The nav order already has a DOM check
    (`tests/e2e/site.spec.ts`).
  - **Proof** (local, with the final config, then reverted): with both
    deliberate changes 13 of 52 visual tests fail – all 10 orrery surface shots (label check names the
    extra `grid.…` key) and the 4 full-page shots (507–1 189 px over the
    budget, nav order). Unchanged: 52/52 green on every run.
  - Found: back-to-back local runs sometimes stop before the first test on
    Vite's preview lock (2 of 7 runs) – not a test flake, local only →
    task 0051 (Roadmap 16e, low).
  - CI: run 47223070087 (234b071) green on attempts 1, 2 and 3 – no
    flakes with the 10 / 100 px budgets.
