# 0056 – Sunset figure: label leftovers (fade on side change, far horizon label)

- **Status:** todo
- **Phase:** 1
- **Depends on:** 0054
- **Estimate:** S

## Goal
The last cosmetic label spots of the "one slope, two paths" figure that
task 0054 left read as clearly as the rest.

## Context
Found in task 0054's review (2026-12-05; screenshots, baselines, view and
latitude sweeps with `#sky[data-label-spots]` logged):
- the selected day's label moves once from the top of its path down to the
  crossing as the windows come in (view ≈ 0.42) – deliberate, but it jumps
  (0054 req. 4, optional, not done);
- desktop, observer view, 65°, winter (`desktop/…/sky-observer-winter-65.png`):
  "HORIZONT" sits in the lower right corner of the ground, far from the
  horizon line (the first free ground spot now that the axis is a faint line);
- Pixel 7, same state: "GEWÄHLTER TAG" crosses the left window's edge;
- 360 px, en and fr, fine drag sweep of the view (600 steps): the
  equator's label changes sides (above ↔ below its path) 3–4 times between
  view ≈ 0.2 and 0.5 (de, pl: none); the 0052 E2E with whole slider steps
  stays within its limit;
- 360 px, `?lat=51&day=355&view=1`: the two γ labels sit side by side below
  the windows, about 8 px apart (different colours, readable).

## Requirements
1. A label that changes sides fades out and in (the figure is drawn only on
   state changes: fade with the view value or a short redraw loop; respect
   `prefers-reduced-motion`).
2. The horizon label prefers ground spots near the horizon line.
3. At 360 px the equator's label changes sides at most once in a fine sweep
   (en, fr).
4. Path labels avoid window edges; neighbouring labels on one row keep a
   word space or more.

## Out of scope
The kept-spot mechanism (0052, 0054).

## Acceptance criteria
- [ ] Screenshots / video at 360 px and desktop show the points above fixed
- [ ] `npm run check` green; visual baselines regenerated and reviewed

## Notes / log
- 2026-12-05: created from task 0054's review.
