# 0028 – 3D model: grab to tilt / pan, continuous zoom

- **Status:** todo
- **Phase:** 4
- **Depends on:** 0027
- **Estimate:** M

Part of the epic **3D Sun–Earth–Moon model** (shared design: task 0025).

## Goal
The visitor grabs the scene to turn the view (tilt up/down, pan around) and
zooms smoothly from outside the Earth's orbit down to just above the Earth.

## Requirements
1. **Orbit camera** around a target, state = target, distance, azimuth,
   elevation (pure `camera.ts`, unit-tested: matrices, clamping, hand-over).
   Elevation clamped (no flipping over the pole). Use three.js
   `OrbitControls` (`three/addons/controls/OrbitControls.js`, task 0025) for
   input handling, damping and limits; configure it from this state and read
   the state back from it, so the target hand-over and zoom range stay in our
   own tested code.
2. **Input** (pointer events, one code path for mouse, pen, touch – as far as
   `OrbitControls` provides it):
   - drag (1 finger / left button) = tilt and pan around the target,
   - wheel / pinch = zoom (logarithmic in distance), zooming towards the
     target,
   - inertia optional, off with `prefers-reduced-motion`,
   - `touch-action: none` only on the canvas; the canvas leaves enough page
     outside it to scroll on phones (or uses a two-finger-pan rule – decide
     and document).
3. **Zoom range:** from beyond the Earth's orbit (whole system) to a few Earth
   radii. As the camera approaches the Earth the target moves smoothly from
   the Sun to the Earth (no jump) and the scale blend `s` (0025) follows the
   distance.
4. **Keyboard and buttons:** arrow keys turn, `+`/`−` zoom when the canvas is
   focused (visible focus style); preset buttons "Whole system" and "Earth"
   (labels in the catalog) that animate the camera there (instant with reduced
   motion).
5. Camera state is part of the page state and, with the time state, goes
   into the URL parameters from 0010 (validated like the other pages').

6. **Leftovers from 0027:**
   - Replace the stop-gap `fitDistanceAu()` in `render/renderer.ts` (the
     camera backs off on narrow canvases so the whole orbit fits) with the
     real camera; on a 360 px phone the Earth is then only ~10 px wide, so
     the default view there should frame the Earth's surroundings better
     (or the "Earth" preset should be one tap away).
   - The scale blend's distances (`SCHEMATIC_FROM_AU`, `TRUE_WITHIN_AU` in
     `scale.ts`) are first guesses; tune them with the real zoom. The badge
     (`#scaleBadge`) already follows `s`.
   - `loop.ts` runs only while time plays: add "while the camera moves /
     damps" to its `shouldRun`.

## Out of scope
Landing on the surface and the observer's view (0029).

## Acceptance criteria
- [ ] Unit tests for camera math, zoom clamping and target hand-over
- [ ] E2E: drag changes the view (canvas pixels differ), wheel zooms,
      keyboard works, presets work; touch drag via Pixel 7 project
- [ ] Page still scrollable on a phone (E2E at 360 px)
- [ ] Texts and screenshots reviewed (Workflow 7); `npm run check`, build,
      E2E green

## Notes / log
