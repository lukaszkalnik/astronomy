# 0028 – 3D model: grab to tilt / pan, continuous zoom

- **Status:** done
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
- [x] Unit tests for camera math, zoom clamping and target hand-over
- [x] E2E: drag changes the view (canvas pixels differ), wheel zooms,
      keyboard works, presets work; touch drag via Pixel 7 project
- [x] Page still scrollable on a phone (E2E at 360 px)
- [x] Texts and screenshots reviewed (Workflow 7); `npm run check`, build,
      E2E green

## Notes / log
- 2026-11-29 – done.
  - **Pure `camera.ts`:** limits (distance 1.3 × 10⁻⁴ AU ≈ 3 Earth radii …
    6 AU, elevation ±85°, azimuth wrapped), `cameraOffsetWorld` /
    `cameraFromOffsetWorld`, target hand-over (`targetBlend`: Sun beyond
    2 AU, Earth within 1 AU, smoothstep in log distance – the target is a
    function of the distance alone, so zooming hands over without a jump and
    presets / links need no extra state), keyboard steps (←/→ 5° azimuth,
    ↑/↓ 5° elevation, `+`/`=` and `-`/`−` ×1.5 distance), presets ("whole
    system": the old space view, backing off with `fitDistanceAu` on narrow
    canvases; "Earth": 0.3 AU from the Earth, 20° up, 50° off the Sun's
    direction so the Earth is mostly lit and the Sun out of view),
    `interpolateCamera` for the preset flight (1.2 s, smoothstep, log
    distance, short way round), `camerasClose`. `fitDistanceAu` moved here
    from `frame.ts` (now only the preset's distance – the 0027 stop-gap in
    the renderer is gone); `frame.ts` gained `fromRenderFrame`.
  - **`render/cameraRig.ts`:** three.js `OrbitControls` (r187 addon) for
    drag (1 finger / left button = turn), wheel / pinch zoom towards the
    target (zoomSpeed 3: ≈ 14 % per wheel notch), damping 0.1 (off with
    reduced motion), pan off (the target is ours), limits from `camera.ts`.
    Each frame: place the camera from the state when the page changed it
    (identity check), otherwise move the target and keep the offset, call
    `controls.update()`, read the state back. Found by the fake-clock E2E: a
    drag that starts and ends between two frames was not drawn, because the
    loop asked "is anything moving?" before drawing – a `pending` flag fixes it.
    OrbitControls' own `change` event is not used: its threshold
    (10⁻³ in scene units = AU) misses small moves close to the Earth.
  - **Scale blend tuned:** the first guess (schematic beyond 0.5 AU, true
    within 0.0032 AU) made the Earth *shrink* on screen while zooming
    towards it (the enlargement fell faster than the distance). Now the blend
    spans the whole zoom, 2.6 AU (the system view) → 2 × 10⁻⁴ AU (≈ 4.7
    Earth radii): the Earth grows all the way (∝ d^−0.23, unit-tested), true
    scale at the last few Earth radii. The badge follows (e.g. Earth view:
    Sun ×12, Earth and Moon ×283, Earth–Moon ×32).
  - **Phones / scrolling (decision):** `touch-action: none` on the canvas
    (one finger turns, two zoom); the canvas is at most 75 vh high, so there
    is always page outside it to swipe (E2E at 360 px: a swipe on the figure
    turns it and does not scroll, a swipe above it scrolls). On desktop the
    wheel over the figure zooms (leftover → 0030).
  - **Layout:** the preset buttons sit on the figure (bottom left), so the
    Earth is one tap away on a phone and the time controls stay right under
    the figure (with the buttons and help between, "play" scrolled the
    figure out of view on Pixel 7 and the loop paused, as designed). The
    help ("How to move the view": drag, zoom, keys, buttons + a sentence on
    the scale) is a list below the time controls. Canvas `tabindex="0"`,
    focus ring drawn inside (the figure clips). The aria-label now says the
    view (whole system / Earth close up) and the side (from above, from
    below, edge-on). The status note's "camera" bullet is gone.
  - **URL:** `&dist=<AU, 6 decimals>&az=<0.1°>&el=<0.1°>`, all three or none,
    validated against the limits; written once the visitor moves the camera
    (drag, wheel, key, preset), not on opening.
  - **Loop:** runs while time plays, a preset flight is under way, or the
    rig reports movement (drag held, inertia, pending input).
  - **Bundle:** orrery main chunk 583 kB minified / 146 kB gzip (0027: 556 /
    139; OrbitControls ≈ 27 kB) – close to the 600 kB warning limit.
  - **Tests:** `camera.test.ts` (inverse, limits, hand-over monotonic and
    smooth, the Earth never swallows the camera and grows while zooming,
    presets, keys, flight, closeness), URL round trip + malformed /
    malicious camera values, `createState` camera; E2E: mouse drag, wheel,
    link round trip, keyboard (no page scroll), presets (reduced motion:
    instant; otherwise in flight, then there), touch drag (Pixel 7), phone
    scrolling at 360 px; `@visual`: space view (regenerated: canvas 75 vh,
    buttons on the figure) and new "Earth close up", stable over repeated runs.
  - **Review (Workflow 7):** read all new texts in de / en / fr / pl;
    screenshots at 1280 px (en, de) and 360 px (fr, pl, full page and Earth
    view), zoom series from 2.6 AU to 1.5 × 10⁻⁴ AU: no overlaps or cut-off
    text; the pl badge takes three lines at 360 px (fine). Leftovers → 0030
    (camera inside the Sun, wheel vs. page scroll on desktop, final help texts).
