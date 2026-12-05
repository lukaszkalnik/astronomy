# 0055 – Flaky sunset `@visual` shots: label spots depend on frame history

- **Status:** done
- **Phase:** 1
- **Depends on:** 0052
- **Estimate:** S

## Goal
The sunset sky screenshots give the same picture on every run, so CI is
green again and the visual check can be trusted.

## Context
- Found in task 0047 (2026-12-05). Since task 0052 (labels keep their spot
  between frames, `keptCandidate`, `#sky[data-label-spots]`), CI fails
  intermittently on a different sunset `@visual` shot each run; locally the
  same shots pass:
  - 99422b5 (main), job 145471829833: `[mobile] sky: default frame`, 6202 px.
    A re-run of the same commit passed.
  - e36cf25: `[desktop] sky: midnight sun at 70°`, 396–545 px.
  - c2b337f (0047, sunset untouched), run 47457663474: `[mobile] sky:
    flying in (task 0049)` (`sky-fly.png`), 2042 px.
- Diff image of the last run (playwright-report artifact): the "HORIZONT"
  label sits at a different candidate spot (lower left instead of right of
  the centre) – everything else is identical. So the spot kept in memory
  depends on which frames were drawn before the shot (timing: resize, font
  load, number of animation frames on a slower CI runner), not on the state.

## Requirements
1. The label spots in a still state are a function of that state alone,
   independent of the frames drawn before it (e.g. reset the kept spots on
   resize / font load / non-animated renders, or let the tests wait for a
   settled `data-label-spots` and reset memory before the shot) – keep the
   0052 behaviour during the fly-in animation.
2. A test reproduces the flake first (e.g. render a different state or size
   before the target state and assert the same `data-label-spots`).
3. Several CI runs in a row green (re-run the job at least twice).

## Out of scope
The label polish of task 0054.

## Acceptance criteria
- [x] Failing test first, then fix
- [x] Sunset `@visual` stable in CI (≥ 3 green runs on one head)
- [x] `npm run check` green; E2E green
- [x] Docs updated (Roadmap)

## Notes / log
- 2026-12-05 – Created from task 0047 (Workflow 9): CI red on its head.
- 2026-12-05 – Merge of 0047 to `main` held (owner): on head 8ae01ef, run
  47458246303 failed on `[mobile] sky: midnight sun at 70°` in the first
  attempt **and** in the re-run – same shot twice, so it may be more
  deterministic on the CI runner than "flaky" suggests. Merge once this
  task makes CI green.
- 2026-12-05 – Fix.
  - **Cause:** the kept-spot memory of task 0052 lived across every render
    except a resize: spots from the first frame (drawn before the web font
    loaded, with fallback metrics – timing-dependent) and from every
    intermediate state (lat slider steps, season chips) survived into the
    shot's state.
  - **Failing test first:** E2E `label spots in a still state do not depend
    on the states drawn before` (`tests/e2e/sunset.spec.ts`) reaches 70°,
    summer solstice through three different control paths and compares
    `data-label-spots` – failed on both projects (e.g. desktop `slope=25 …
    horizon=18` vs `slope=23 … horizon=17`).
  - **Fix** (`src/pages/sunset/main.ts`): the memory is cleared whenever
    latitude or orbit position differ from the last render, on resize, when
    `document.fonts.ready` resolves and on every `loadingdone` of a font
    face. Only camera moves (view slider, figure drag) carry spots over, so
    the 0052 fly-in behaviour stays (its E2E passes).
  - **Baselines regenerated** (reached through several states, now placed
    for the final state): desktop `sky-midnight-sun`, desktop
    `sky-observer-winter-65`, mobile `sky-midnight-sun`. Reviewed old vs
    new: all labels clear; horizon / axis labels moved, "GEWÄHLTER TAG" at
    65° winter moved left above the "S" letter, "HORIZONT" on phones at 70°
    lies on the horizon line on the right (before: left) → requirement 5 in
    task 0054. Latitude drags now place labels afresh every step (as before
    0052) → requirement 6 in task 0054.
  - **Checks:** `npm run check` green; local E2E 343 passed (incl.
    `@visual` with the pinned Chromium). CI run 47519618603 on head 4a9a492
    green in three attempts (first run + two re-runs). 0047's merge to
    `main` is no longer held by CI.
- 2026-12-05 – Done. Leftovers: task 0054 requirements 5 and 6.
