# 0033 – Sunset: pause the Earth's rotation; Earth or Sun as frame of reference

- **Status:** done
- **Phase:** 1
- **Depends on:** 0031, 0032
- **Estimate:** M

## Goal
In the sky figure the reader can stop and restart the daily rotation (the
suns moving along their paths, the light turning round the Earth), and can
choose what stands still in the zoomed-out Earth view: the Earth (as now –
the sunlight turns round it) or the Sun (the sunlight is fixed and the
Earth turns, carrying the observer and their sky).

## Context
- Owner request (2026-11-29).
- Today one state flag `playing` (button "Pause"/"Abspielen" under the race)
  drives both the hour angle of the suns on the sphere and the race
  (`src/pages/sunset/animation.ts`).
- The Earth view (task 0031, `render/skyEarth.ts`) is drawn in the
  observer's frame: the globe stands still and the light turns with the
  animated hour angle. `zoomCaption` explains this.
- Everything in the sky figure is projected through one orthographic camera
  (`render/skyGeometry.ts`); a Sun-fixed view is the same scene with the
  camera turned the other way round the Earth's axis.

## Requirements
1. **Pause / continue rotation** (owner decision: separate from the race):
   a button in the sky panel stops and restarts only the hour angle on the
   sphere and the Earth; the race keeps its own Play/Pause. `aria-pressed`
   while running; off by default with `prefers-reduced-motion`.
2. **Frame of reference switch** "fixed in the picture: Earth | Sun"
   (two-chip group, `aria-pressed`): Earth = today's view. Sun = in the
   Earth view the sunlight keeps its direction on screen, and the globe with
   the observer, the latitude circle and the sky bubble turns once a day
   about the Earth's axis. Switching turns smoothly (jumps with reduced
   motion).
3. Owner decision: the Sun frame applies to the Earth view only. While
   zooming in it blends back, so "Your sky" (zoom 1) is always the
   observer's view and pixel-identical to now. The zoomed-out view keeps
   the whole circle the observer travels in the picture.
4. Pure, unit-tested geometry: the turned camera keeps the sunlight
   direction and the Earth's centre fixed on screen for every hour angle
   in the Sun frame; Earth frame and zoom 1 equal the plain camera.
5. Texts (de, en/en-US, fr, pl): button labels, switch label and options,
   a caption on reference frames for lay readers (what "frame of
   reference" means, that both views describe the same motion).
6. E2E: the rotation button stops/starts the sky without touching the race;
   the frame switch changes the Earth view and not "Your sky"; reduced
   motion. Visual baseline of the Earth view in the Sun frame.

## Out of scope
- A Sun-fixed frame at zoom 1 (a turning horizon is hard to read).
- The orbit around the Sun (Phase 4 orrery).

## Acceptance criteria
- [x] Rotation pause button, independent of the race; reduced motion off
- [x] Earth / Sun frame switch; Sun frame in the Earth view only; zoom 1 unchanged
- [x] Pure geometry unit-tested
- [x] Texts in de/en/en-US/fr/pl, reviewed
- [x] E2E + visual baselines; existing sky baselines unchanged
- [x] Screenshots reviewed (desktop + 360 px, fr/pl, both frames, zoom 0/0.5/1)
- [x] `npm run check`, build and E2E green
- [x] Docs updated (README / Roadmap)

## Open questions
- (answered by the owner, 2026-11-29) Separate pause from the race: yes.
  Sun frame at every zoom or only in the Earth view: Earth view only.

## Notes / log
- 2026-11-29 – Done.
  - State: `spinning` (hour angle on the sphere / Earth, button `#spin`
    "Drehung anhalten / fortsetzen") is separate from `playing` (the race).
    Both are off with reduced motion. `frame` (0 Earth … 1 Sun) +
    `frameTarget`, switched by the chip pair "Fest im Bild: Erde | Sonne"
    and turned smoothly by `flyStep()` (jump with reduced motion).
  - Pure geometry `frameGeometry.ts` (+ tests): `rotateAbout()` (Rodrigues),
    `sunFrameWeight(frame, zoom)` (0 at zoom 1, so "Your sky" is unchanged),
    `sunFrameTurnDeg()` (the scene turns by +H about the Earth's axis, so
    the Sun stays where it is at local noon – both frames agree at noon),
    `framedView()` (zoomed out, the Sun frame shows the whole Earth with the
    observer's circle: view radius 3.2 around the Earth's centre) and
    `framedCamera()`: turning the scene is turning the camera the other way,
    so occlusion, night side, rays and labels needed no change. Tests: the
    sunlight direction and the Earth's centre stay fixed on screen for every
    hour angle; the observer moves; Earth frame = plain camera.
  - New: when the observer turns to the far side (`behindEarth()`), the
    globe hides their sky where both overlap (clip outside the globe's disc;
    Sun frame only, so the Earth-frame pictures stay pixel-identical).
  - A blend between the frames (while switching or mid-zoom) turns by a
    fraction of the hour angle wrapped to ±180°; it jumps once a day at
    local midnight. Only visible mid-zoom with the rotation running;
    accepted.
  - Texts: `spinPause`, `spinPlay`, `frameLabel`, `frameEarth`, `frameSun`,
    `frameCaption` (what a frame of reference is, both views describe the
    same motion, the choice applies to the zoomed-out view, the race has
    its own button). Glossary rows: frame of reference, circle of latitude,
    tangent plane (from 0032).
  - E2E: rotation pauses without stopping the race (and the race's button
    no longer stops the sky – existing tests now use `#spin`); the Sun frame
    changes the Earth view and not "Your sky"; reduced motion. New baseline
    `sky-earth-sun-frame.png` (desktop + mobile); regenerated full pages
    (new controls and caption) and desktop horizon (sub-pixel shift, the
    panel moved). All other sky baselines unchanged. Reviewed.
  - Review: de/en/fr/pl at 1280 and 360 px; Sun frame over a day at zoom 0
    and 0.5; controls at 360 px. Fixed: the sky bubble was drawn over the
    globe while behind it. The Polish switch label wraps onto two lines at
    360 px (keeping it on one line pushed "Słońce" alone onto the next
    line) – accepted.
  - Leftover → task 0009: the new buttons are chips (~25 px), covered by
    0009's touch-target requirement.
