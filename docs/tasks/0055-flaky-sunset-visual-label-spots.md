# 0055 – Flaky sunset `@visual` shots: label spots depend on frame history

- **Status:** todo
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
- [ ] Failing test first, then fix
- [ ] Sunset `@visual` stable in CI (≥ 3 green runs on one head)
- [ ] `npm run check` green; E2E green
- [ ] Docs updated (Roadmap)

## Notes / log
- 2026-12-05 – Created from task 0047 (Workflow 9): CI red on its head.
- 2026-12-05 – Merge of 0047 to `main` held (owner): on head 8ae01ef, run
  47458246303 failed on `[mobile] sky: midnight sun at 70°` in the first
  attempt **and** in the re-run – same shot twice, so it may be more
  deterministic on the CI runner than "flaky" suggests. Merge once this
  task makes CI green.
