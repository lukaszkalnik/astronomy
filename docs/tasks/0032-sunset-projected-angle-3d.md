# 0032 – Sunset: explain the projected angle γ with a 3D view

- **Status:** todo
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
- [ ] Toggle turns the camera to face the setting point and back; reduced
      motion jumps; disabled without a sunset
- [ ] Tangent plane drawn; square when face on
- [ ] On-screen angle shown live; equals γ (±0.5°) when face on; pure
      function unit-tested
- [ ] Text explains foreshortening and the link to the horizon view, in
      de/en/fr/pl
- [ ] Horizon view draws the true γ (checked / tested)
- [ ] E2E + visual baselines; existing baselines unchanged
- [ ] Texts and screenshots reviewed (de, en, en-US, fr, pl; desktop + 360 px;
      four seasons; φ = 0°, 51°, 70°; during and after the camera move)
- [ ] `npm run check`, build and E2E green
- [ ] Docs updated (README / Roadmap)

## Open questions
- Face the setting point from outside the sphere (as now) or from the
  observer's eye looking out (mirror image, matches the horizon view's left
  and right)? Proposal: from the observer's eye, so the face-on sphere and
  the race view below agree.
- Should the camera lift the elevation limit (≥ 4°) only for this view?
  Proposal: yes, allow 0° in this view only.

## Notes / log
