# 0032 – Sunset: explain the projected angle γ with a 3D view

- **Status:** done
- **Phase:** 1
- **Depends on:** 0031
- **Estimate:** M

## Goal
A lay reader sees three different-looking crossing angles: the arcs at the
setting points in the celestial sphere, the "true shape" close-up (e.g.
32,1°) and the horizon view. Make it clear, with a 3D camera move, why the
angle drawn on the sphere looks different from γ: it is the true angle seen
at a slant (foreshortened). Seen straight on, it is exactly γ.

## Context
- Owner request (2026-11-29), after task 0031: the figure "should make clear
  why the angular horizontal projection differs". The zoom from 0031 shows
  where the sky sphere sits on the Earth, but not why the angle looks
  different.
- Sky figure: `src/pages/sunset/render/sky.ts`. The angle arcs come from
  `angleArc()` in `render/skyMarks.ts` (horizon tangent → path tangent at
  the setting point, projected by the orthographic camera from
  `render/skyGeometry.ts`). The close-up `render/skyInset.ts` draws γ
  undistorted ("WINKELLUPE γ · WAHRE GESTALT"). The horizon view
  `render/horizon.ts` shows the paths as the observer sees them, facing the
  setting point.
- Geometry: γ lies in the plane tangent to the sphere at the setting point
  p₀ (spanned by the horizon tangent and the path tangent). An orthographic
  camera looking along −p₀ (straight at the setting point from outside, or
  from the observer's eye outwards, which mirrors it) sees that plane face
  on, so the angle on screen equals γ. From any other direction the plane is
  tilted and the drawn angle is foreshortened: bigger or smaller than γ.
  Camera elevation is then 0° (p₀ is on the horizon), but the sky camera
  is limited to ≥ 4° (`CAM_EL_MIN_DEG` in `state.ts`).

## Requirements
1. **"Look at the sunset point" view:** a control in the sky figure (button
   next to the zoom controls) that turns the camera smoothly until it looks
   straight at the selected day's setting point (camera azimuth = setting
   azimuth, elevation 0°). The angle arc at the setting point then shows γ
   with its true shape, the same angle as the close-up. With
   `prefers-reduced-motion` it jumps. A second press (or the drag) returns
   to the free camera. Polar day/night (no setting point): disabled, with
   the reason given (as in the readout).
2. **Make the tangent plane visible** while turning: a small translucent
   square at the setting point that contains the horizon tangent and the
   path tangent. Seen at a slant it is a parallelogram, which shows the
   foreshortening. It is face on (a square) exactly when the angle is true.
3. **Live angle on screen vs true γ:** while the camera moves (and while
   dragging), the figure shows the angle as drawn on screen next to the
   arc, and the close-up keeps the true γ. Both match in the face-on view.
   The on-screen angle is a pure, unit-tested function of the camera and
   the setting point (e.g. `projectedAngleDeg(cam, p0, tPath, tHorizon)` in
   `render/skyGeometry.ts` or a pure module next to it). Test: face on gives
   γ, a tilted view does not, and the result is symmetric.
4. **Link to the horizon view:** the text says that the race view below is
   what you see when you face the setting point, which is why its paths
   cross the horizon at the true γ. Check that `horizon.ts` draws the paths
   at γ for every latitude and season (unit test of its geometry, if it
   does not already have one). If it does not, fix it or record why.
5. **Texts** (de, en + en-US if needed, fr, pl; terms from
   `src/i18n/GLOSSARY.md`): button label, tangent-plane label, on-screen
   angle label (e.g. "on screen 41°" vs "γ = 32,1°"), and a short paragraph
   in the caption or the "Der Schnittwinkel" prose explaining
   foreshortening in lay words. Define every symbol where it first appears
   (owner rule, task 0022).
6. Keyboard operable, `aria-pressed` on the toggle, labels fitted to the
   translated length, no label overlap (use `src/lib/labelLayout.ts`).
7. E2E: the button turns the camera (the canvas changes, and after the move
   the shown on-screen angle equals γ within 0.5°); it is disabled at
   polar day; reduced motion jumps. Visual baseline of the face-on view
   (desktop + mobile). Existing default baselines unchanged.

## Out of scope
- A perspective (non-orthographic) camera for the sphere.
- Changes to the zoom from task 0031 (both views should combine: zoomed out,
  the button still faces the setting point).

## Acceptance criteria
- [x] Toggle turns the camera to face the setting point and back; reduced
      motion jumps; disabled without a sunset
- [x] Tangent plane drawn; square when face on
- [x] On-screen angle shown live; equals γ (±0.5°) when face on; pure
      function unit-tested
- [x] Text explains foreshortening and the link to the horizon view, in
      de/en/fr/pl
- [x] Horizon view draws the true γ (checked / tested)
- [x] E2E + visual baselines; existing baselines unchanged
- [x] Texts and screenshots reviewed (de, en, en-US, fr, pl; desktop + 360 px;
      four seasons; φ = 0°, 51°, 70°; during and after the camera move)
- [x] `npm run check`, build and E2E green
- [x] Docs updated (README / Roadmap)

## Open questions
- Face the setting point from outside the sphere (as now) or from the
  observer's eye looking out (mirror image, matches the horizon view's left
  and right)? **Decided:** from the observer's eye (camera azimuth = setting
  azimuth + 180°), so the face-on sphere and the race view agree.
- Should the camera lift the elevation limit (≥ 4°) only for this view?
  **Decided:** yes – 0° in the face view only; dragging out of it clamps
  to ≥ 4° again.

## Notes / log
- 2026-11-29 – Done.
  - Pure geometry in `src/pages/sunset/faceGeometry.ts` (+ tests):
    `setPoint()` (p₀, path and horizon tangents – `angleArc()` now uses it),
    `faceCameraDeg()`, `blendCamera()` (short way round), `skyCameraDeg()`
    (user camera → zoom turn → face blend), `projectedAngleDeg(cam, tPath,
    tHorizon)` (the requirement's `p0` argument is not needed: the camera is
    orthographic), `tangentSquare()`. Tests: face on = γ for φ 0…70° and
    every season, the default camera is off by > 5°, tilting up / down gives
    the same angle, order of the directions does not matter.
  - Race view: path direction and sun position moved to the pure
    `raceGeometry.ts` (+ tests: every path at γ for φ 0…69.7°, δ ±23.44°;
    sinks one disc diameter in the sunset's duration; speed along the path
    15°/h · cos δ). The horizon baselines on desktop are pixel-identical.
  - State: `face` (0…1), `faceTarget`, `dragging`. The toggle "Blick zum
    Untergangspunkt" sits under the zoom slider (`aria-pressed`,
    `aria-describedby="warn"`); the animation loop turns the camera with
    `flyStep()`, reduced motion jumps. Dragging leaves the face view from
    the current camera (baked into the user's camera). Without a sunset the
    toggle is disabled and the sky shows the user's camera; the choice is
    kept, so sliding φ through polar day and back returns to the face view.
  - In the face view the near half of the sphere (behind you) is faded
    instead of the far half, compass letters lift off the edge-on horizon
    and those behind you fade; the horizon label may sit just below the line.
  - Tangent square (half-size 0.26), "BERÜHREBENE" and "AUF DEM BILD x°"
    (`render/skyFace.ts`) show while turning, in the face view and while
    dragging; "= γ" is added when the shown value equals γ to 0.1°. The
    square is an obstacle for the other sky labels. The on-screen angle is
    also written to `#sky[data-screen-angle-deg]` for the E2E test.
  - Texts: `faceSet`, `skyTangentPlane`, `skyOnScreen(True)`, `faceCaption`
    (foreshortening, link to the race view and why the pink sun runs left
    there) in de/en/en-US/fr/pl.
  - Baselines: new `sky-face.png` (desktop + mobile); regenerated full pages
    (new button + caption) and mobile orbit/horizon (sub-pixel shift only, the
    canvases moved down). All default sky baselines unchanged. Reviewed.
  - Review: screenshots de/en/fr/pl at 1280 and 360 px; φ = 0°, 51°, 65°,
    70°; all four seasons; mid-turn, face on, after dragging, zoomed out,
    polar day (disabled). Fixed in the review: an infinite recursion in the
    outline helper, "HORIZONT" lying on the edge-on horizon line, path
    labels on the square, "= γ" shown at 31,7° vs 32,1° (tolerance now
    0.05°), face view lost after passing polar day; text fixes in fr ("la
    course" clashed with the race), pl (verb aspect, punctuation), de.
  - Leftover → task 0009: the new toggle is a chip (~25 px high) like the
    other sunset chips; 0009 already covers their touch-target size.
