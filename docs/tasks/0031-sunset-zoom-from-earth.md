# 0031 – Sunset sky figure: zoom from the Earth in space to the observer

- **Status:** done
- **Phase:** 1
- **Depends on:** 0024
- **Estimate:** M

## Goal
The celestial-sphere figure of the sunset page is hard to read for lay people:
it shows a projected sphere around the observer without saying how it relates
to the tilted Earth. A continuous 3D zoom from the whole Earth in space down
to the observer's sky makes the projection clear: the horizon is the plane
touching the Earth where you stand, the celestial axis is parallel to the
Earth's axis, the celestial equator lies in the plane of the Earth's equator,
and the Sun sets when your place turns across the day/night line.

## Context
- Owner request (2026-11-29): "make the sunset path geometry projection
  clearer with a 3d model zooming into an Earth based observer's view".
- The sky figure (`src/pages/sunset/render/sky.ts`) already draws a 3D scene
  with an orthographic camera (`render/skyGeometry.ts`) in the observer's
  frame (x = East, y = North, z = up, celestial sphere radius 1).
- three.js is reserved for the orrery epic (0025–0030, scheduled last). This
  figure stays Canvas 2D: the scene is a few circles and lines, the existing
  camera covers it, and no runtime dependency is added.

## Requirements
1. A zoom value `s ∈ [0, 1]` in the page state: `s = 1` is today's sky view
   (pixel-identical, so the existing baselines stay), `s = 0` the Earth seen
   from space with the observer's sky as a small (enlarged, not to scale)
   sphere on top of it. Zoom is logarithmic; the camera target moves from the
   Earth's centre to the observer. The zoom math is pure and unit-tested.
2. Earth view, in the same (draggable) camera: globe with day and night
   halves – lit by the Sun of the selected day, turning with the animated
   hour angle, so the observer crosses the day/night line exactly when the
   Sun dots set; Earth's axis through the poles; Earth's equator; the
   observer's latitude circle; the observer's point; sunlight rays. Hidden
   parts of lines on the far side are faded.
3. The parallels are visible: the celestial axis through the observer is
   parallel to the Earth's axis; the horizon disc is tangent to the globe.
4. Labels (all four languages, fitted to their length): Earth's axis,
   equator, "you", night, sunlight, and a "sky sphere enlarged – not to
   scale" note. Earth labels fade out while zooming in, the sky labels and
   the γ close-up fade in near `s = 1`.
5. Controls: a labelled zoom slider under the figure (keyboard operable) and
   two buttons "Earth in space" / "Your sky" that fly there smoothly (jump
   with `prefers-reduced-motion`). Default `s = 1`.
6. Texts: the figure caption explains the zoom and the three parallels; the
   sky canvas gets an `aria-label`.
7. E2E: the zoom controls change the figure; no console errors; no
   horizontal scroll at 360 px. Visual baseline of the Earth view (desktop +
   mobile).

## Out of scope
- True-scale Earth / sky sphere (the sky sphere is infinitely far; drawn as a
  small bubble with a note).
- three.js, textures, wheel/pinch zoom (wheel would hijack page scrolling).

## Acceptance criteria
- [x] `s = 1` renders exactly as before (existing sky baselines unchanged)
- [x] Earth view with day/night, axis, equator, latitude circle, observer,
      sunlight; parallels visible; labels in de/en/fr/pl
- [x] Zoom slider + two fly-to buttons; reduced motion jumps
- [x] Pure zoom math unit-tested
- [x] E2E smoke + visual baselines for the Earth view; reviewed
- [x] Texts and screenshots reviewed (de, en, en-US, fr, pl; desktop + 360 px;
      s = 0, 0.5, 1; seasons; φ = 0°, 51°, 70°)
- [x] `npm run check`, build and E2E green
- [x] Docs updated (README / Roadmap)

## Notes / log
- 2026-11-29 – Done.
  - Pure zoom math in `src/pages/sunset/zoomGeometry.ts` (+ tests): log zoom
    `zoomView(s)`, layer fades `zoomLayers(s)`, `zoomCamera()` (turns the
    camera +62° azimuth / −8° elevation at s = 0, so the Earth is seen from
    the west: the observer's meridian with axis, latitude angle φ and the
    sunset side faces the viewer), `flyStep()`, `nightOutline()` (front
    half of the terminator + night half of the limb), circle helpers.
  - Earth renderer `render/skyEarth.ts` (+ `render/earthLabels.ts`); the sun
    marks moved from `sky.ts` to `render/skyMarks.ts` (files < 300 lines).
    Scale: Earth radius = 2 sky-sphere radii (note on the canvas). The
    Earth is lit by the selected day's Sun at the animated hour angle (the
    picture is in the observer's frame, so the light turns round the Earth),
    so the observer crosses the day/night line exactly when the pink Sun
    sets. Also drawn: the axis through the centre and φ as the angle at the
    centre between equator and observer.
  - Controls: zoom slider (0…100) + "Erde im All" / "Dein Himmel"
    (exponential fly in the animation loop; jump with reduced motion).
    Default s = 1. No wheel/pinch zoom (would hijack page scrolling).
  - s = 1 is pixel-identical: all existing sky baselines passed unchanged.
    Regenerated: full pages (taller sky panel) and mobile orbit/horizon
    (antialiasing only – the canvases moved by a fraction of a device pixel);
    new `sky-earth.png` (desktop + mobile). All reviewed.
  - Review: screenshots en/de/fr/pl at 1280 and 360 px, s = 0/0.4/0.5/0.8/1,
    φ = 0°/51°/70°, June and December solstice, equinox. Fixed in the review:
    zoom row overflowed at 360 px (now wraps), labels cut at the canvas edge
    (clamped), "ÄQUATOR"/"SONNENLICHT" overlapping (nudged apart), Earth's
    axis label lying on the axis at φ = 0°, Earth labels cluttering the sky
    mid-zoom (fade out earlier), latitude circle hiding the equator at φ = 0°.
  - Leftover → task 0009: the new zoom buttons are chips (~25 px), like all
    sunset chips; touch-target size added to 0009's requirement.
- 2026-11-29 – Fixes after the owner's review of a recorded video (Polish,
  phone screenshots):
  - Labels jumped while the Sun turned: the sunlight label hopped between
    rays and pushed "Erdachse" and the scale note aside. Now the scale note
    is placed first at a fixed spot, the moving sunlight label last; it
    tries each ray's start and keeps clear of the sky bubble. Labels are
    kept inside the canvas vertically too (one was cut at the top edge).
  - Sunlight rays drew straight across the globe when the Sun was behind
    it, and started outside the picture. New pure `hiddenByGlobe()` (exact
    sphere occlusion for the orthographic camera) and `sunRays()` (rays aimed
    at the visible part of the lit side; none along the line of sight), both
    unit-tested; rays are hidden where they pass behind the globe, get an
    arrow head only on a visible end, and start inside the canvas below the
    scale note.
  - Considered three.js for correct occlusion: not needed here – the globe is
    the only occluder and a sphere test is exact; three.js stays for the
    orrery epic (0025).
  - `sky-earth.png` baselines regenerated and reviewed; re-recorded video
    checked frame by frame.

