# 0043 – 3D model: fewer repeated degree labels in the wide view on the ground

- **Status:** done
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
- [x] 1–2 done
- [x] `npm run check`, build, E2E green; baselines regenerated and reviewed
- [x] Roadmap updated

## Notes / log
- 2026-12-01: `surfaceLabelSpots` (`src/pages/orrery/labelSpots.ts`) now
  gives each altitude circle at most two degree labels: the labelled azimuth
  nearest the view's direction, and the one right opposite it when that is in
  view and ≥ `GRID_LABEL_GAP_PX` away (the circle curves over the top of the
  figure, or is a ring round the centre when looking up). The view's
  direction is the horizontal part of `forward − up`, which is defined also
  when looking straight up (the old `forward` azimuth was not).
- A first try allowed the second label anywhere ≥ 135° round; the video
  showed it popping in and out at the figure's edge (W when looking SE at the
  horizon), so only the exact opposite azimuth is used.
- On an upright phone looking straight up the 60° ring is only ~80 px across,
  so the gap rule leaves it one label (tested).
- Tests: `labelSpots.test.ts` "degree labels in the wide view" – straight up,
  60° up, horizon; phone 344×400 and laptop 1000×560, widest view.
- Visual: `scene-surface-day.png` (desktop) regenerated – the 30° circle keeps
  only the label in the view's direction (SE); reviewed. Other baselines unchanged.
- Video review (laptop 1280×800 and phone 360×780, de and pl, widest view,
  ↑ from the horizon to the zenith and back, label positions logged every
  150 ms): never more than two labels per circle, the second always opposite
  the first, no flicker. No new problems found.
