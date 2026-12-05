# 0054 – Sunset figure: last label polish (γ on phones, path label nudges)

- **Status:** done
- **Phase:** 1
- **Depends on:** 0052
- **Estimate:** S

## Goal
The last small label blemishes of the "one slope, two paths" figure that
task 0052 left are gone.

## Context
Found in task 0052's review (2026-12-05, screenshots and slider sweeps with
the label spots logged per step, `#sky[data-label-spots]`):
- at 360 px in the observer view (`?lat=51&day=172&view=1`, de) the label
  "γ = 32,1°" sits left of its arc across the right window's edge and the
  faint upper part of the selected path – readable, but on two lines;
- late in the fly-in (view ≈ 0.53–0.68, 1280 px) the celestial equator's
  label nudges 10 px up and down between its two "above" offsets
  (`-8` / `-18` in `placePathLabel`) a few times;
- observer view at 65° in winter on the Pixel 7 (visual baseline
  `mobile/…/sky-observer-winter-65.png`): "GEWÄHLTER TAG" and "HORIZONT"
  stack 4 px apart at the lower left – different colours, but tight;
- the selected day's label still moves once from the top of its path down
  to the crossing as the windows come in (view ≈ 0.42) – a deliberate
  move, but it could fade instead of jumping.

## Requirements
1. The γ labels sit next to their arcs, clear of the window edges and the
   paths, at 360 px in all four languages.
2. Stacked labels have clear air (≥ 8 px) or sit apart.
3. Path labels do not nudge back and forth during the sweep (log the spots
   per step as in 0052).
4. Optional: a label that has to change sides fades out and in.
5. From task 0055 (fresh placement after every non-camera change, new
   baselines): observer view in winter at 65° on desktop
   (`desktop/…/sky-observer-winter-65.png`) – "GEWÄHLTER TAG" sits a few px
   above the compass letter "S"; midnight sun at 70° on phones
   (`mobile/…/sky-midnight-sun.png`) – "HORIZONT" lies on the horizon line.
   Both readable; keep compass letters and the horizon line clear.
6. From task 0055: moving the latitude slider or the Earth now places the
   labels afresh every step (only camera moves keep spots, so still states
   are reproducible). Check in a latitude sweep video whether labels jump;
   if so, keep spots during a drag and place them afresh once it ends.

## Out of scope
New labels; the kept-spot mechanism itself (0052).

## Acceptance criteria
- [x] Screenshots at 360 px and desktop show the γ labels clear
- [x] Sweep log / video without back-and-forth nudges
- [x] `npm run check` green; visual baselines regenerated and reviewed

## Notes / log
- 2026-12-05: created from task 0052's review.
- 2026-12-05 – Implemented.
  - **γ labels (req. 1):** `placeGammaLabel` (`render/skyLabels.ts`): right
    next to the arc (first ring), else centred below the window
    (`WindowMarks.bottomAt`, `render/skyParts.ts`), else further round the
    arc. In the observer view the celestial axis (drawn at 30 % alpha) is a
    faint line for placement, so it no longer blocks the spot below a
    window. Path labels are placed before the γ labels (they have the fewest
    spots; otherwise "GEWÄHLTER TAG" touched "γ = 9,0°" at 65° winter, 360 px).
    At 360 px (`?lat=51&day=172&view=1`) "γ = 32,1°" now sits inside the
    right window, right of the trace, clear of the edges, in de/en/fr/pl.
  - **Stacking (req. 2, 5):** `gapYPx` 4 → 8 in the slope figure. The
    horizon label also gets spots just below / above each ground point: a
    horizon seen edge-on (side view) is a line through all spots, and the
    label used to lie on it (mobile `sky-midnight-sun`, also `sky-default`).
  - **Nudges (req. 3):** `keptCandidate` takes `lanes` (offset within a
    side); a spot in another lane counts `OTHER_LANE_PX` = 20 px further, so
    a path label slides along its lane instead of switching between 8 and
    18 px above the path. Horizon spots carry sides (left / right of the
    view) and rows as groups / lanes. Fine drag sweep of the view (600
    steps, both directions, `#sky[data-label-spots]`), 1280 px, de:
    selected day's lane changes 13 → 1, equator on the way back 7 → 0
    (en: 21 → 3). 30 px was tried and changed nothing for the latitude drag.
  - **Latitude drag (req. 6):** the video (360 px, observer view, 40° → 66°)
    showed the γ labels jumping between inside and below their windows and
    "HORIZONT" changing sides. Now spots are kept while the latitude
    slider or the Earth is dragged (pointer down) and placed afresh on
    release (`src/pages/sunset/main.ts`), so still states stay reproducible
    (0055). Video after the fix: labels only slide; one move where the
    second window goes (midnight sun).
  - **Fade (req. 4, optional):** not done → task 0056.
  - **Tests:** unit test for lanes (`labelLayout.test.ts`); E2E: the 0052
    fly-in test also counts lane nudges (≤ 2 per label), new test "labels
    keep their spots while the latitude slider is dragged, fresh after it"
    (fails without the drag fix: 6 / 5 jumps).
  - **Baselines:** all sunset sky shots + full pages regenerated (desktop,
    mobile), reviewed old vs new: horizon label off the line in side views,
    "GEWÄHLTER TAG" / "HORIZONT" no longer stacked at 65° winter (phone),
    γ labels below / beside their windows.
  - **Checks:** `npm run check` green (988 unit tests); local E2E 345 passed,
    5 skipped (the per-project orrery skips), incl. `@visual` with the
    pinned Chromium.
  - **Leftovers → task 0056** (low priority, cosmetic): the selected day's
    label still moves once at view ≈ 0.42 (fade, req. 4); desktop 65° winter:
    "HORIZONT" now in the lower right corner of the ground, far from the
    horizon line; phone 65° winter: "GEWÄHLTER TAG" crosses the left window's
    edge; 360 px 51° winter: the two γ labels sit side by side below the
    windows only ~8 px apart; at 360 px (en, fr) the equator's label still
    changes sides 3–4 times in a fine view sweep.
  - **CI:** run 47524377860 on head 25ce457 green (audit, lint, typecheck,
    unit, build, E2E incl. `@visual`).
