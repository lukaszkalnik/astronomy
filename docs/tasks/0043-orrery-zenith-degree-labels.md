# 0043 – 3D model: fewer repeated degree labels in the wide view on the ground

- **Status:** todo
- **Phase:** 4 (follow-up of 0040)
- **Depends on:** 0040
- **Estimate:** S

## Goal
The wide (stereographic) view on the ground shows each altitude circle's
degrees once or twice, not all the way round.

## Context
Task 0040's video review: looking up towards the zenith in the widest view,
the 60° circle appears as a ring in the middle of the figure and carries
its "60°" label up to 8 times (one per labelled azimuth,
`GRID_LABEL_AZIMUTHS_DEG` in `src/pages/orrery/labelSpots.ts`), even with
the 140 px gap rule (`GRID_LABEL_GAP_PX`) added in 0040. Readable, but
cluttered; judged acceptable for 0040 and tracked here.

## Requirements
1. At most two degree labels per circle in view (e.g. nearest the view's
   direction, and one on the other side when the circle is a ring around
   the centre), still clear of other labels.
2. Unit test in `labelSpots.test.ts` (zenith look, widest view, phone and
   laptop sizes); visual baselines reviewed; video check of looking up and down.

## Acceptance criteria
- [ ] 1–2 done
- [ ] `npm run check`, build, E2E green; baselines regenerated and reviewed
- [ ] Roadmap updated

## Notes / log
