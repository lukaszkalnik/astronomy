# 0052 – Sunset figure: labels keep their spot during the fly-in

- **Status:** done
- **Phase:** 1
- **Depends on:** 0049
- **Estimate:** S

## Goal
While the camera of the "one slope, two paths" figure moves, its text labels
stay where they are as long as that spot is still free, instead of jumping
to another side.

## Context
Found in the video analysis of task 0049 (2026-12-04, slider swept 0 → 1 at
1200 px and 360 px): `render/sky.ts` places every label afresh each frame
with `src/lib/labelLayout.ts`. Mid-flight (view ≈ 0.55–0.75) the "HORIZONT"
label flips from the right to the left half of the figure and the
"GEWÄHLTER TAG" label hops along its path between a few frames. Nothing
overlaps; it is only restless. The orrery solved the same problem with kept
spots (`placeLabels(…, kept)`, task 0039).

## Requirements
1. Each label of the sunset sky figure keeps its previous candidate while
   that candidate is still clear (or nearly as good), as in the orrery.
2. A video of the slider sweep shows no label jumping while its old spot is
   free (Workflow 7).
3. Crowded spots seen in task 0045's review (labels in Inter 10 px since
   then; all states existed before 0045 except where noted):
   - observer view on phones (`?view=1`, 51°, summer; visual baseline
     `mobile/…/sky-observer.png`): "GEWÄHLTER TAG" sits right on top of
     "HIMMELSÄQUATOR" (2 px apart, read as one block) and away from its path
     – new in 0045 (taller labels);
   - the γ labels cross the window's horizon line (both windows, every
     observer view) – the window lines are not obstacles for
     `placeNearPoint`;
   - midnight sun at 360 px (fr, `?lat=69.7&day=172&view=1`): the polar note
     and "JOUR CHOISI" touch;
   - polar night at 360 px (pl, `?lat=69.7&day=355&view=0`): the slope label
     "NACHYLENIE 90° − φ = 20,3°" crosses the dashed sky axis;
   - observer view in winter at 65° on phones: "γ = 9,0°" moved onto the
     dotted sight line (0045).

## Out of scope
New labels or a different figure.

## Acceptance criteria
- [x] Labels keep their spots during the fly-in (video analysis)
- [x] The crowded spots of requirement 3 are clear (screenshots at 360 px and desktop)
- [x] Unit test for the kept-spot choice; `npm run check` green
- [x] Visual baselines unchanged or regenerated and reviewed

## Notes / log
- 2026-12-04: requirement 3 added from task 0045's screenshot review.
- 2026-12-04 (task 0053): the camera timing changed (fly-in 0 … 0.7, near
  linear; windows fade in over 0.58 … 0.7; Suns run from 0.7) and the figure
  is full width on desktop. The jumps remain: in the sweep video
  "équateur céleste" / "jour choisi" swap sides during the flight, and both
  curve labels move to the top corners once the γ arcs appear (~0.7).
- 2026-12-05: done.
  - **Kept spots.** `keptCandidate()` in `src/lib/labelLayout.ts` (unit
    tests next to it): candidates have ids that stay the same while the
    camera moves – a path label's by the 3D sample point of its path plus
    side and offset, the horizon label's by azimuth spot, the others by
    index. The spot of the last frame wins while it is clear of labels and
    at most `KEEP_COST` (40) worse than the best; when it is blocked, the
    good-enough candidate nearest to it wins, one on the other side of the
    path counting `OTHER_GROUP_PX` (40) further – the label slides along
    its path instead of flipping above ↔ below. Memory: a `Map` owned by
    `main.ts`, passed through `update()` into `drawSky()`, cleared on
    resize. `#sky[data-label-spots]` lists key=id for tests.
  - **Proximity alone was not enough:** mid-flight the camera swings the
    figure by more than 40 px per slider step, so spots are kept by id.
  - **Labels in corners** (0053's note): `placePathLabel` clamped
    candidates of off-screen path points into the figure; now only points
    on screen are used.
  - **Horizon label** spots 10° apart on three rings (was 5 spots), so it
    slides; it is placed after the path labels (they have few spots – the
    selected day's label sat on top of the horizon label at 65° in winter).
  - **Obstacles:** the celestial axis is a line; the windows' horizon
    lines and the sight lines are soft (avoided, may be crossed); a label
    lying along a line never costs as much as covering another label
    (line cost capped below the overlap penalty); vertical gap between
    labels 2 → 4 px (the two stacked path labels on phones). The slope
    label has two more spots high in the southern sky (polar night: the
    steep axis no longer runs through it).
  - **Review (Workflow 7):** slider sweeps 0 → 100 recorded and logged
    (fr / de 1200 px, fr / pl 360 px, label positions every step, element
    shots every step tiled into sheets): path labels keep their side and
    slide along their path; left: one early horizon shift (step 3, while
    the horizon opens from a line to an ellipse), the axis label following
    its fast-swinging tip mid-flight (it fades out there), the selected
    day's label moving once down to its crossing as the windows come in.
    E2E `labels keep their spots while the camera flies in` counts side
    changes (≤ 2 per label; without memory 4–5).
    Requirement 3 states at 360 px and desktop (de, fr, pl): all clear; at
    360 px the "γ = 32,1°" label (51°, summer, observer view) crosses the
    right window's edge and the faint upper path – readable; and path
    labels still nudge 10 px up and down between the two "above" offsets
    in the late flight; at 65° in winter on the Pixel 7 "GEWÄHLTER TAG"
    and "HORIZONT" stack 4 px apart → task 0054.
  - **Visual baselines:** the 4 px vertical gap is the sunset figure's own
    (`Obstacles.gapYPx`); as the shared default it hid an orrery grid label
    on mobile. Regenerated: the sunset sky shots (desktop, mobile) and the
    mobile full page – reviewed old vs new: the slope label left the axis
    (midnight sun), the selected day's label left the top corner (fly-in,
    mobile), the stacked path labels moved apart (observer, mobile); the
    rest are moved but clear labels. Orrery and moon path unchanged.
    E2E (non-visual) 281 passed.
