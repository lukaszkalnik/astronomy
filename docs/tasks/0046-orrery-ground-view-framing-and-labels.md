# 0046 – Orrery: less ground on landing, compass labels above the horizon, Earth's orbit near the Earth

- **Status:** done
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
- [x] Landing shows mostly sky (horizon in the lower ~15–20 %) on desktop and 360 px
  (desktop 18 %; an upright 360 px phone ≈ 25 %, see log)
- [x] Compass labels return above the horizon; failing test first, no new flicker (video)
- [x] Earth's orbit near the Earth confirmed correct and made readable (decision logged)
- [x] Screenshots in fr and pl, desktop and 360 px; baselines reviewed
- [x] `npm run check`, build, E2E green
- [x] Docs updated (CLAUDE.md orrery notes, Roadmap)

## Open questions
- Item 3: fade, text, or both? → both (see log).

## Notes / log
- Planned 2026-12-01 from the owner's screenshots.
- Done 2026-12-03.
- **1. Landing look.** `landingAltDeg(aspect)` (`sky.ts`) puts the horizon
  in the middle of the widest (200°, stereographic) view
  `LANDING_GROUND_SHARE` = 18 % above the bottom: ~51° up at aspect 1.6,
  46° in the 1152 × 643 desktop figure. On a tall figure it stops where the
  top edge would reach the far horizon (ground upside down at the top):
  68° on a 360 px phone (figure 0.81), ground ≈ 25 % there – the closest
  the 200° view allows without ground at the top; the owner checks it on
  the phone (added to 0038). The stereographic horizon is a circle, so the
  lower corners still show ground (east and west sit at mid-height at the
  sides). `landingLook`, `landingFor` and `standOnEarthView` take the
  figure's aspect (preset chip, tours, keys, scroll-down landing).
  `DEFAULT_LOOK` (15° up) stays as the fallback (no figure size; links
  always carry `lalt`).
- **2. Compass label below the horizon.** Reproduced in
  `labelSpots.test.ts` (W's spot above blocked for one frame, then free:
  W stayed below because the kept spot was still "good enough"). Fix: a
  request can set `preferFirst` (`labelPlacement.ts`): its first candidate
  wins whenever it is entirely free, keeping still holds among the others;
  compass labels use it. Found on the way: with the higher look on a phone
  the horizon is a full circle, and "above" on screen put the labels of
  the far side (north, behind you) outside it, on the ground. Compass
  labels now go towards the zenith (`boxAlong`, the direction to the same
  azimuth 5° up), which is straight up in the usual view. Video review
  (desktop + 360 px, descent and a pan with labels logged every 100 ms):
  no back-and-forth jumps; desktop 0 blinks; on the phone a few labels
  appear / disappear at the figure's edge while the horizon circle turns
  (5° per frame in the test pan) – no flicker.
- **3. Earth's orbit near the Earth.** Not only perspective: it was a
  rendering bug. The orbit is drawn from 360 samples (one per day, 2.6
  million km apart); in close-ups (e.g. "one day", 0.003 AU) the sample on
  the camera side lies *behind* the camera, and the GPU (SwiftShader here;
  the owner's screenshot shows the same) drops a line segment with one end
  behind the camera entirely – confirmed with a bare three.js page, with
  and without the log depth buffer, near plane 1e-6 and 1e-4. So the
  segment through the Earth vanished, leaving only the far stub that bends
  onto the plane's horizon. Fix (`orbitLine.ts`, pure, tested):
  `orbitInFront` cuts the loop 1e-5 AU in front of the camera, and the line
  fades out between 10 and 30 camera distances (`orbitFade`), so the far
  part piling up on the horizon is gone; whole system and "Earth close up"
  are unchanged (fade starts beyond the orbit). Labels anchor only on the
  unfaded part (`earthOrbitFadeFromAu`). Tests: the sampled orbit passes
  within the Earth's true radius every day of a year; in the "one day"
  close-up the drawn line runs through the Earth's disc and out to both
  sides. Decision: (c) both – plus one sentence in the legend ("Close up
  you only see the part near the Earth – farther away it fades out", all
  four languages) rather than the ecliptic glossary entry, which stays at
  two sentences. The Moon's orbit has no such segment (the camera is near
  the Earth, far from the Moon's orbit compared to its sample spacing).
- **Baselines.** Regenerated: the orrery surface views (compass labels
  move a few px along the horizon's normal). Regenerating showed stale
  baselines that had passed CI under the loose tolerance (degree labels
  from before 0043, the header nav from before 0044 on the moon path and
  sunset full-page shots): regenerated too, and the tolerance gap is
  tracked as **task 0050** (next after this task).
- Leftovers → tasks: phone landing view to be judged by the owner →
  **0038** (requirement 2); visual tolerance → **0050**.
