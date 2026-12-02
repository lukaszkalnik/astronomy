# 0046 – Orrery: less ground on landing, compass labels above the horizon, Earth's orbit near the Earth

- **Status:** todo
- **Phase:** 4 (orrery follow-up)
- **Depends on:** 0040, 0043
- **Estimate:** M

## Goal
Three things the owner saw on the 3D model (2026-12-01, Polish UI, desktop
screenshots) are fixed or made understandable:
1. "Stań na Ziemi" (stand on the Earth) shows too much ground – there is
   nothing to see there; the sky should fill the figure.
2. A compass label ("Z" = west) sat **below** the horizon while the others
   sat above it.
3. The Earth's orbit near the Earth ("Earth close up" view) bends sharply
   next to the Earth and runs flat to the side – it looks like a bug.

## Context
1. **Ground share.** Landing uses `DEFAULT_LOOK` (`src/pages/orrery/view.ts:71`):
   look towards the south at `lookAltDeg: 15` with the widest field of view
   (`fovDeg: 200`, across the figure, stereographic). In a wide desktop
   figure the horizon then sits at about 60 % of the height, so ~40 % of the
   figure is dark ground (owner screenshot: horizon at y ≈ 590 of 960 px in
   the middle). The same look is used by the preset chip, the "things to
   try" tours and when a link has `desc=1` without `lalt`.
2. **Compass label below the horizon.** `surfaceLabelSpots`
   (`src/pages/orrery/labelSpots.ts:472-485`) gives each compass point two
   candidates – above the horizon first, below second. `placeLabels`
   (`labelPlacement.ts:113-124`) keeps the spot a label had in the last frame
   while it costs at most `KEEP_SPOT_COST` (40) more than the best one
   (task 0039, against flicker). Likely cause (not yet reproduced): during a
   pan the "above" spot of W was blocked for a moment (a degree label,
   Saturn's label, the figure edge), the label moved below and then stayed
   there because the kept spot is never blocked. A later screenshot of the
   same place shows W above the horizon again.
3. **Earth's orbit.** Not a computing error, as far as checked: the orbit is
   a circle of 1 AU, and the camera is only a few hundred thousand km from
   the Earth, just above the orbit's plane. In perspective the part of the
   orbit near the Earth looks straight; the rest runs away for hundreds of
   millions of km and piles up on the plane's horizon line – so the line
   bends at the Earth and runs flat to the figure's edge. The Moon's orbit
   (shown ×5–8 wider) does the same. To a lay reader it still looks wrong.

## Requirements
1. Landing (preset chip, tours, scroll-down landing without a remembered
   look) frames the sky: the horizon at about the lower 15–20 % of the
   figure in the middle, on desktop and on an upright phone (the look
   altitude follows from the figure's aspect and the projection, not one
   fixed number). The visitor can still look down to the ground by dragging
   (`LOOK_ALT_MIN_DEG` stays). A link with `lalt` keeps its value.
2. Reproduce item 2 in a unit test (a pan where the "above" spot is blocked
   for one frame, then free again), then fix it: a compass label goes back
   above the horizon as soon as that spot is free (e.g. no keeping for a
   candidate that is not the first one, or a lower keep cost for compass
   labels) – without bringing back the flicker that task 0039 fixed (check
   on a video, Workflow 7).
3. Earth's orbit near the Earth: first confirm with a pure test that the
   drawn line matches the perspective of the true orbit (the sampled
   polyline passes through the Earth, `scene.ts` `earthOrbitAu`). Then make
   it read correctly, options to choose from with screenshots:
   (a) fade the orbit line with distance from the camera, so the far part
   that piles up on the horizon disappears; (b) a short sentence in the
   "not to scale" / glossary text ("seen from close by, the Earth's orbit
   curves away into the distance"); (c) both.
4. Visual baselines of the surface view and the "Earth" preset regenerated
   and looked at; E2E for the landing look updated.

## Out of scope
- Changing the field of view of the wide view (task 0040).
- Moving the camera of the "Earth close up" preset.

## Acceptance criteria
- [ ] Landing shows mostly sky (horizon in the lower ~15–20 %) on desktop and 360 px
- [ ] Compass labels return above the horizon; failing test first, no new flicker (video)
- [ ] Earth's orbit near the Earth confirmed correct and made readable (decision logged)
- [ ] Screenshots in fr and pl, desktop and 360 px; baselines reviewed
- [ ] `npm run check`, build, E2E green
- [ ] Docs updated (CLAUDE.md orrery notes if `DEFAULT_LOOK` changes, Roadmap)

## Open questions
- Item 3: fade, text, or both? Proposed: fade (it removes the odd flat part)
  plus one sentence in the glossary.

## Notes / log
- Planned 2026-12-01 from the owner's screenshots.
