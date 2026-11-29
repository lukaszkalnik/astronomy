# 0034 – Sunset: Sun frame shows the sunlight running to the right

- **Status:** done
- **Phase:** 1
- **Depends on:** 0033
- **Estimate:** S

## Goal
In the zoomed-out Earth view with "Fixed in the picture: Sun", the sunlight
runs horizontally from left to right on screen, whatever camera the reader
had dragged to before – the classic textbook picture of the Earth in
sunlight.

## Context
- Owner request (2026-11-29): „Nieruchome na obrazie: Słońce" should put the
  sun rays horizontally to the right.
- Task 0033 kept the user's camera in the Sun frame and only turned it with
  the Earth, so the rays kept whatever slant the user's camera gave them.

## Requirements
1. Sun frame (weight 1): the sunlight lies in the screen plane, pointing
   right, for every hour angle, latitude and season; the Earth's axis points
   up as far as it can (it leans towards/away from the Sun by δ).
2. Owner decision: dragging in the Sun frame tilts the picture about the
   sunlight line (vertical drag; rays stay horizontal; ±70°, default 20°
   from the north side so the circle of latitude is not edge-on).
   Horizontal drag does nothing there. The Earth frame keeps its own camera.
3. Switching frames and zooming blend smoothly between the two cameras;
   "Your sky" (zoom 1) unchanged.
4. Caption on the frames explains the light from the left and the drag.

## Out of scope
- Persisting the tilt in the URL (the camera is not in the URL either).

## Acceptance criteria
- [x] Rays horizontal to the right in the Sun frame (unit-tested for many φ, δ, H, tilt)
- [x] Vertical drag tilts about the rays; Earth frame camera unaffected (E2E)
- [x] Smooth blend (frame switch, zoom)
- [x] Texts de/en/fr/pl, reviewed
- [x] Visual baselines regenerated and reviewed
- [x] `npm run check`, build and E2E green
- [x] Docs updated (Roadmap)

## Notes / log
- 2026-11-29 – Done.
  - `frameGeometry.ts`: `sunFrameCamera(lat, decl, tiltDeg)` – the camera at
    local noon with r = away from the Sun, u = the Earth's axis made
    perpendicular to r, turned about r by the tilt; `framedCamera()` still
    turns it with the Earth, so the rays stay put for every hour angle.
    `blendCameras(a, b, k)` turns camera a by the fraction k of the single
    rotation to b (quaternion, Shepperd's method; half turns handled).
    `sky.ts` blends the user camera to the Sun camera by the frame weight.
  - State `sunTiltDeg` (default 20, ±70); the drag edits it when the Sun
    frame weight is ≥ 0.5, otherwise the usual azimuth/elevation.
  - The day–night boundary is now always a vertical line in the Sun frame
    (its plane is perpendicular to the rays).
  - Text: one sentence added to `frameCaption` in de/en/fr/pl.
  - Baselines: `sky-earth-sun-frame.png` (new picture), the full pages
    (longer caption); the orbit and horizon element screenshots moved by
    ~3 px (page layout shift, content identical) – accepted.
  - Review: de/pl/fr at 1280 and 360 px, June and December, after a drag,
    mid-zoom (0.25, 0.5). The two upper rays end behind the sky bubble's
    horizon disc (their arrowheads are hidden there); the lowest ray shows
    its arrowhead – accepted.
- 2026-11-29 – Owner report: dragging the sphere/Earth to the right turned
  it the other way. Fix: `dragCameraDeg()` (`state.ts`, with the drag
  constants moved there from `render/sky.ts`) now turns the camera so the
  grabbed front of the sphere follows the pointer (drag right → azimuth
  up). Unit test `state.test.ts` failed with the old sign. The vertical
  direction (and the Sun-frame tilt) already followed the pointer. No
  baseline changes (the default camera is unchanged).
