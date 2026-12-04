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

## Out of scope
New labels or a different figure.

## Acceptance criteria
- [ ] Labels keep their spots during the fly-in (video analysis)
- [ ] Unit test for the kept-spot choice; `npm run check` green
- [ ] Visual baselines unchanged or regenerated and reviewed

## Notes / log
