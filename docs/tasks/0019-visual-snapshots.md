# 0019 – Visual regression snapshots (screenshot comparisons)

- **Status:** done
- **Phase:** 0 (before 0004: the snapshots guard that refactor)
- **Depends on:** 0007
- **Estimate:** M

## Goal
Catch unintended visual changes in the figures and the page layout. The 0007
smoke tests check that something is drawn and that the readouts change, but
not *what* is drawn: a wrong curve, a mirrored moon icon, a shifted label or a
broken colour would pass. Screenshot comparisons (`toHaveScreenshot`) close
that gap where no textual oracle exists.

## Context
- 0007 req. 4 (optional snapshots) was deferred to this task.
- Determinism we already have: fixed clock (`page.clock`), `timezoneId`,
  `locale`, self-hosted fonts (no system-font variance once
  `document.fonts.ready`), `reducedMotion: "reduce"` freezes the sunset page.
- Canvas backing store follows `devicePixelRatio` (capped at 2,
  `src/lib/canvas.ts`), so desktop (DPR 1) and Pixel 7 (DPR 2.625 → 2) render
  different pixels; both are worth covering (HiDPI bugs).
- Pixel output depends on the Chromium build (Skia, font rasteriser). The
  cloud container's pre-installed Chromium (`/opt/pw-browsers`, Playwright
  1.63) is **not** the one CI uses (Playwright 1.65 bundle), so snapshots
  generated in the container may not match CI. Baselines must come from the
  same environment that compares them.
- Upcoming tasks change visuals **on purpose** (0008 design tokens and
  navigation, 0014 translated labels, 0011 refraction); they update the
  affected baselines in the same change and the reviewer looks at the diff
  images.

## Where screenshots are appropriate (and where not)
Use a screenshot when the output is graphical and has no simple assertion;
keep text assertions for text.

| Page | Target | States | Why |
|------|--------|--------|-----|
| Mondbahn | `#sky` (element) | fixed time, Köln; same time, Sydney (southern sky) | curves, hour dots, weekday labels, break line |
| Mondbahn | `#year` (element) | Köln 2026 | daily dots, full-moon circles, sun line |
| Mondbahn | `#cyc` (element) | default | 18.6-year envelope, sun dashes |
| Mondbahn | `#phase` (element) | new, waxing half, full, waning crescent; one state at `lat < 0` | icon geometry and southern mirroring (CLAUDE.md gotcha) |
| Sunset | `#sky` canvas | default frame (reduced motion), 70° midnight sun | sphere, arcs, projection |
| Sunset | `#orbit` canvas | each season chip | Earth position, axis |
| Sunset | `#horizon` canvas | t = 0 and after `runFor` a fixed time (paused clock) | race, two suns, horizon cut |
| both | full page | desktop 1280 and 360 px | layout, wrapping, cards, no overflow |

Not snapshotted: readout values (asserted as text in 0007), focus rings and
hover states (0009 audit), animation in motion (only frozen frames),
anything that depends on "now" without a fixed clock.

Full-page shots are few (one per page and project) because any copy change
touches them; element shots are the main safety net.

## Requirements
1. Specs in `tests/e2e/visual/*.spec.ts`, tagged `@visual`, reusing the 0007
   helpers. Each test: fixed clock, `reducedMotion: "reduce"`, wait for
   `document.fonts.ready` and two animation frames before shooting.
2. `toHaveScreenshot` defaults in `playwright.config.ts`:
   `animations: "disabled"`, `caret: "hide"`, `scale: "css"` only where DPR
   is not the point, and an explicit tolerance (start with
   `maxDiffPixelRatio: 0.002`, `threshold: 0.2`; tighten or loosen with a
   reason in the notes). No `mask` unless a region is genuinely
   nondeterministic – note each one.
3. Baselines under `tests/e2e/__screenshots__/{projectName}/…` via
   `snapshotPathTemplate`, committed for **Linux/Chromium only**. On other
   platforms the `@visual` tests are skipped (they still run in CI).
4. One reproducible way to (re)generate baselines in the CI environment:
   a `workflow_dispatch` workflow ("Update screenshots") that runs
   `npx playwright test --grep @visual --update-snapshots` and uploads the PNGs
   as an artifact (read-only permissions; it does **not** push). The owner or
   a session downloads, reviews and commits them. If the official Playwright
   container image for the pinned version gives identical pixels locally,
   document that as an alternative.
5. Scripts: `npm run test:visual` (`playwright test --grep @visual`) and
   `npm run test:visual:update`. `npm run test:e2e` keeps running everything,
   so CI compares on every push and deploy.
6. Dependabot bumps of `@playwright/test` can change rendering: document that
   such a PR needs regenerated baselines (and reviewed diffs) before merge.
7. Keep the repo light: element shots at their natural size, full-page shots
   only where listed; total baselines < 5 MB.

## Out of scope
- Other browsers (Firefox, WebKit) – may come with 0009.
- Snapshots per locale – added with 0014 if the translated layouts need them.
- Pixel comparison against the legacy pages (done once in 0003).

## Acceptance criteria
- [x] `@visual` tests green in CI on both projects; total E2E runtime still < 1 min
- [x] A deliberate visual change (e.g. swap two colours in
      `src/pages/sunset/style.css`, or drop the southern mirroring of the
      phase icon) fails the suite with a readable diff in the uploaded report;
      a harmless re-run does not flake (run the suite 3× in CI)
- [x] "Update screenshots" workflow produces baselines that pass unchanged
      (only runnable once the workflow is on `main` – owner checklist below)
- [x] `npm run check` green
- [x] Docs updated: CLAUDE.md (commands, rule "intended visual change ⇒
      regenerate and review baselines in the same change"), README, Roadmap

## Open questions
- Can baselines be generated in the cloud container (install the matching
  Chromium with `npx playwright install chromium`, if the network allows) so a
  session can update them without the workflow round trip? Try it first; fall
  back to the workflow.
- Is 0.002 the right tolerance for canvas antialiasing at DPR 2? Decide from
  the 3× flake check.

## Notes / log
- 2026-11-28 – Implemented.
  - Specs: `tests/e2e/visual/moon-path.spec.ts` (sky Köln + Sydney, year,
    cycle, phase icon new / waxing half / full / waning crescent + waxing half
    in Sydney, full page) and `tests/e2e/visual/sunset.spec.ts` (sky default +
    70° midnight sun, orbit per season chip, horizon at start and after 4 s of
    animation, full page); setup in `visual.ts`. 16 tests per project, all
    in one `@visual` describe; each phase test also asserts the phase name so
    a drifting date shows up as a text failure, not a mystery diff.
    Desktop full page at 1280 px, mobile full page at 360 px.
  - Waiting: moon path uses `setFixedTime` (real rAF) → `document.fonts.ready`
    + two frames; sunset uses the paused clock (`install` + `pauseAt`), so it
    waits for fonts and advances frames with `page.clock.runFor(100)` instead.
  - Config: `snapshotPathTemplate` →
    `tests/e2e/__screenshots__/{project}/{spec path}/{name}.png`;
    `animations: "disabled"`, `caret: "hide"`, no masks (nothing
    nondeterministic found).
  - **Scale:** first tried `scale: "css"` for SVG shots. CI then differed on the
    *mobile* moon-path sky (83 px above threshold, colour fringes on text
    labels): Chromium's downscaling from DPR 2.625 to CSS pixels is not
    bit-identical between the container and the GitHub runner, while
    device-scale shots (sunset canvases) matched exactly. Now `scale:
    "device"` is the default; only the two full-page shots use `"css"` (they
    matched, and stay small). Total baselines 2.3 MB (38 PNGs).
  - **Tolerance:** `threshold: 0.2`, `maxDiffPixelRatio: 0.0005` (not 0.002).
    With 0.002 a cyan/rose swap in `src/pages/sunset/style.css` passed the
    desktop horizon shot (0.14 % of pixels differ) and the full pages. With
    0.0005 it fails every sunset shot except the desktop full page (few
    cyan/rose pixels on a 1280 × ~2600 page) – element shots are the net.
    Repeated local runs are pixel-identical, so the margin is for runner noise.
  - Deliberate-change checks (local): dropping the southern mirroring in
    `phaseIcon.ts` fails exactly "phase icon is mirrored in the south" on both
    projects (≈ 50 % of the icon differs); the colour swap fails 7 of 8
    sunset shots. Diffs (expected / actual / diff PNG) are in the HTML report
    CI uploads on failure.
  - Non-Linux: `playwright.config.ts` sets `grepInvert: /@visual/` when
    `process.platform !== "linux"` (the tests tsconfig has no Node types, so
    the config decides, not the spec).
  - Open question answered: **yes, baselines can be generated in the cloud
    container.** `/opt/pw-browsers` holds the 1.63 Chromium, but
    `PLAYWRIGHT_BROWSERS_PATH=<scratch>/pw npx playwright install chromium`
    downloads the 1.65 build (cdn.playwright.dev is reachable); with that
    browser the baselines matched CI (after the scale change). Documented in
    CLAUDE.md. The official Playwright Docker image was not tried (no Docker
    in the container).
  - "Update screenshots" workflow (`.github/workflows/update-screenshots.yml`,
    `workflow_dispatch`, `contents: read`, uploads the `screenshots`
    artifact, never pushes). GitHub only dispatches workflows that exist on
    the default branch (dispatch on this branch returned 404), so it can be
    run only after merge – see owner checklist.
  - Scripts `test:visual`, `test:visual:update`; `test:e2e` runs everything.
    Runtime: 56 tests ≈ 18–21 s locally, ≈ 20 s in CI.
  - Dependabot/Playwright bumps: rule in CLAUDE.md (regenerate + review
    baselines before merging).
  - CI flake check: run 32 (b703983) green, re-run green, run 33 (61f4e55)
    green – 3× green, no flakes, so 0.0005 stays; the 0e9326f runs were
    cancelled by later pushes, run 30 (a6f0211, CSS scale) failed as noted.
  - Owner checklist (after merge to `main`):
    1. Actions → "Update screenshots" → Run workflow.
    2. Download the `screenshots` artifact and compare with
       `tests/e2e/__screenshots__/` (`git diff --stat` after copying it in
       should be empty; if not, review and commit, then tick the criterion).
  - 2026-11-28: owner ran "Update screenshots" on `main` (run 46173003764,
    8ff5ea6). Artifact copied over `tests/e2e/__screenshots__/`: 38 files,
    `git status` clean – CI baselines are identical. Criterion ticked.
  - 2026-12-03 (task 0050): the tolerance is now `maxDiffPixels: 10` with
    `threshold: 0.2` instead of `maxDiffPixelRatio: 0.0005` – the ratio let
    a missing or extra figure label (~30 px) and a changed nav order on the
    full pages pass. The orrery shots also check the shown labels by name
    (`expectFigureLabels`). The full pages allow 100 px. The browser gets a
    fixed fontconfig (`tests/e2e/fonts.conf`): without it, text edges
    differed between the container and CI by up to ~500 px per shot (the
    container's image had changed its font settings since the 2026-11-28
    comparison). Measurements in the 0050 notes.
