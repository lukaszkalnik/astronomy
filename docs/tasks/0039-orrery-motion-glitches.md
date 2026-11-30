# 0039 – 3D model: motion glitches (readout, labels, dashes, landing, take-off)

- **Status:** done
- **Phase:** 4 (follow-up of 0036, 0037)
- **Depends on:** 0037
- **Estimate:** M

## Goal
The 3D model looks calm while time runs and while the camera moves: no
jumping text or labels, no turning dashes, a gentle landing and a ground
that does not let go at the first zoom-out.

## Context
Owner test of the orrery (2026-11-30), confirmed on a Playwright video
(frame sheets, label positions logged every 100 ms):
1. Readout texts changed length every frame at fast speeds and wrapped
   differently, so the items jumped; values changing 30×/s are unreadable.
2. On the ground time kept running at up to 30 days per second: the sky only
   flickered between day and night.
3. Labels jumped from side to side every frame (the Earth label alternated
   left / right – read as two labels); orbit labels raced round with the body.
4. The dashes of the Moon's orbit turned: the orbit was sampled from the
   Moon's current position on, so the dash pattern started at the Moon.
5. Zooming out on the ground lifted off at the first wheel notch.
6. The "Stand on the Earth" flight dropped through the descent in its last
   fraction of a second.
7. The Moon's phase was only a name.

## Requirements
1. While time runs, the readout and the date / time inputs are written at
   most every `READOUT_EVERY_MS` (500 ms, `controls.ts`); paused, at once.
   The readout is a fixed grid (no flex wrap), so changing values never move
   the other items.
2. Entering the descent (by zoom, preset or link) slows time to at most one
   hour per second (`SURFACE_MAX_SPEED`, `speedForView()` in `state.ts`);
   a preset flight to the ground slows it when it starts. Back in orbit the
   earlier speed returns, unless the visitor chose a speed meanwhile.
3. Labels keep their spot while it stays free (`KEEP_SPOT_COST`,
   `placeLabels(…, kept)`, candidates named by stable `ids`). Orbit labels
   sit at fixed places of the orbit; in close-ups the Earth's orbit label sits
   at fixed screen fractions along the visible part of a dense arc around the
   Earth (`alongVisibleLine`, `earthOrbitNearAu`).
4. Orbits are sampled from whole periods after J2000 (`orbitStartMs()` in
   `scene.ts`) and resampled only when that start changes (or the scale):
   the dashes stay put.
5. On the ground, zooming out first builds up a pull of `TAKE_OFF_PULL_E`
   (≈ 5 wheel notches; the view widens a little as feedback); only zoom
   beyond it lifts off; a pull let go springs back (`zoomWithDetent()` in
   `view.ts`, `cameraRig.ts`). Keyboard `−` is unchanged.
6. Preset flights move evenly in a "flight depth" in which the descent counts
   `DESCENT_FLIGHT_WEIGHT` (5) times; flights take up to 4 × 1.2 s.
7. The readout shows the phase as an icon (the moon path page's icon, now in
   `src/pages/shared/phaseIcon.ts`, mirrored south of the equator) with
   "waxing" / "waning" (or the name at new / full moon); the icon's
   aria-label gives the full name and the lit percentage.
8. CLAUDE.md: animations are always checked with a video analysis (owner rule).

## Acceptance criteria
- [x] 1–7 implemented, unit tests for `orbitStartMs`, `speedForView`,
      `zoomWithDetent`, `flightDepth`, label keeping, `alongVisibleLine`
- [x] Video before / after analysed (frame sheets; label positions logged)
- [x] Texts reviewed in de, en, fr, pl; screenshots desktop + 360 px
- [x] `npm run check`, build, E2E green; visual baselines regenerated and reviewed
- [x] CLAUDE.md (video rule, shared phase icon), Roadmap updated

## Notes / log
- Before / after videos: phase names flickered up to 8×/s at 30 days/s and
  the orbit labels changed side every few frames; after the change the
  Moon's-orbit label stays at one spot except while the Moon passes it, the
  Earth's-orbit label glides along the line in close-ups.
- Found on the video: the link after a preset flight kept the flight's
  start view (the address bar was scheduled only when the flight began).
  Now scheduled again when it ends.
- Owner reports during this task that need more than a fix here – the
  field of view on the ground (cannot see east and west together), the
  Moon drawn true size so its phase is invisible, the tilted / curved
  horizon while not fully landed – are task
  [0040](0040-orrery-surface-view-field-and-moon.md); the southern
  hemisphere check is task [0041](0041-southern-hemisphere.md).
