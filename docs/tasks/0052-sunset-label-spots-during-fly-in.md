# 0052 – Sunset figure: labels keep their spot during the fly-in

- **Status:** todo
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
- [ ] Labels keep their spots during the fly-in (video analysis)
- [ ] The crowded spots of requirement 3 are clear (screenshots at 360 px and desktop)
- [ ] Unit test for the kept-spot choice; `npm run check` green
- [ ] Visual baselines unchanged or regenerated and reviewed

## Notes / log
- 2026-12-04: requirement 3 added from task 0045's screenshot review.
- 2026-12-04 (task 0053): the camera timing changed (fly-in 0 … 0.7, near
  linear; windows fade in over 0.58 … 0.7; Suns run from 0.7) and the figure
  is full width on desktop. The jumps remain: in the sweep video
  "équateur céleste" / "jour choisi" swap sides during the flight, and both
  curve labels move to the top corners once the γ arcs appear (~0.7).
