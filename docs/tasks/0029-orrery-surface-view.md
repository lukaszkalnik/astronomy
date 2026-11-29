# 0029 – 3D model: observer on the Earth's surface

- **Status:** done
- **Phase:** 4
- **Depends on:** 0028
- **Estimate:** L

Part of the epic **3D Sun–Earth–Moon model** (shared design: task 0025).

## Goal
Zooming in further, the visitor lands on the Earth at a chosen place and sees
the sky from there: horizon, Sun and Moon at their true altitude and azimuth,
moving as time runs – the same sky the moon path page plots.

## Requirements
1. **Descent:** continuing the zoom of 0028 below a few Earth radii moves the
   camera to the observer (`observerFrame`, 0026) and turns it from looking at
   the Earth to looking along the horizon – one continuous motion, reversible
   by zooming out. A "Stand on the Earth" preset button does the same.
2. **Surface camera:** eye at the observer, grab = look around (azimuth,
   altitude clamped e.g. −10°…90°), zoom / pinch = field of view within a
   range; keyboard as in 0028.
3. **Scene on the surface:** ground (opaque below the horizon), horizon line
   with compass letters N/E/S/W (localized, azimuth convention N = 0°
   clockwise), optional altitude grid; sky colour from the Sun's altitude
   (day, twilight, night – simple gradient); no atmospheric refraction yet, like
   the moon path page (0011, which comes after the epic, adds it to both
   pages with the same core function); Sun and Moon at true angular size
   (with an optional "enlarge" switch, shown in the badge), the Moon lit from
   the Sun so its phase and tilt of the lit side are right (mirrored on the
   southern hemisphere automatically).
4. **Place:** the same location choice as the moon path page has now
   (place list; move it to a shared module so 0012 – after the epic – can
   add geolocation and coordinates to both pages at once) with the same
   storage and validation rules. Any new storage
   updates `privacy.html`.
5. **Readout:** altitude and azimuth of Sun and Moon as numbers (`tx.fmt`),
   defined in the text where they first appear (owner rule 0022).
6. **Accuracy:** Sun and Moon in the view match `sunMoonPosition()` within
   0.1° (airless until 0011; test projects the rendered direction / uses the scene math from
   0026's consistency test).

## Out of scope
Stars and planets (possible later idea), eclipses.

## Acceptance criteria
- [x] Continuous zoom from space to the surface and back (E2E: zoom steps,
      canvas changes, no console errors)
- [x] Unit test: surface camera direction of Sun / Moon equals
      `sunMoonPosition()` within 0.1° at ≥ 4 dates/places
- [x] `@visual` baselines: surface view by day, at night with Moon, southern
      hemisphere; desktop + Pixel 7
- [x] Texts and screenshots reviewed (Workflow 7); `npm run check`, build,
      E2E green

## Notes / log
- 2026-11-29 – done.
  - **One zoom path (`view.ts`):** the camera state is now `ViewState` =
    orbit camera (0028) + `descent` (0 orbit … 1 on the ground) + `look`
    (azimuth, altitude −10°…90°, field of view 2°…70°). `zoomDepth` maps it
    to one coordinate: orbit distance (6 AU → 1.3 × 10⁻⁴ AU), then the
    descent (2 e-folds of zoom ≈ 13 wheel notches / 5 × `+` / one wide
    pinch), then the field of view. Zooming out runs the same path back, so
    the descent is continuous and reversible. Entering the descent, the look
    is set to `landingLook` (`sky.ts`): towards the Sun if up, else the Moon,
    else the equator; 15° up so the horizon shows, higher for a body above 45°.
  - **Descent pose (`pose.ts`):** swing round the Earth to the observer's
    zenith (until 0.5), lower the camera log-evenly to 10 km (below that the
    64 × 32 sphere's facets would show), tilt from looking down to the look
    (0.2 … 0.9, quaternion slerp, so up never flips), fade in the surface
    scene from 0.75. First tries tilted late and showed a blurred close-up
    of the map, and the orbit lines crossed the sky: now the limb shows early
    and the orbits and the observer dot are drawn only in orbit.
  - **Surface scene (`render/sky.ts`):** own unit-sized scene in the local
    frame (east, north, up → `localToRenderFrame`), no depth precision issues:
    sky dome with vertex colours from `skyLight()` (day ≥ 6°, twilight −3°,
    night ≤ −12°, linear between; twilight glow on the Sun's side), Sun and
    glow (additive), Moon (Lambert, lit by a directional light from the
    Moon→Sun vector, additive so its dark part shows the sky; strong light so
    the terminator is crisp), ground (opaque, hides bodies below the
    horizon), horizon and 30° / 60° circles. Sizes are the true angular radii;
    the "enlarge" switch (×5) shows in the badge. No refraction (note on the
    page). Labels (compass points, `30°`, `60°`) are HTML over the canvas,
    placed with `projectDirection` (`skyLabels.ts`).
  - **Input (`render/cameraRig.ts`):** `OrbitControls` keeps turning the
    orbit camera; its zoom is off and the rig does wheel (same 14 % per
    notch), trackpad pinch and touch pinch itself along the zoom path; on the
    way down / on the ground a drag turns the look (the sky follows the
    finger) and `OrbitControls` is disabled. Keys: `+`/`−` along the whole
    path, arrows turn the look by 5° (an eighth of the view when narrow).
    Preset "Stand on the Earth" (`aria-pressed`), flights interpolate the zoom
    depth, up to 2.4 s for the long way down.
  - **Place (`src/pages/shared/location.ts`):** presets, storage, validation,
    URL codec and place menu moved out of the moon path page; place names to
    `common.place…` (sunset's Cologne chip too). Storage key renamed
    `moonPath.location` → `site.location` (one place for the site; no users
    yet, no migration); privacy notes in 0017. The orrery has the place menu
    (+ "Other place" when the location is not a preset); 0012 adds free input
    to both pages.
  - **Readout:** Sun and Moon "{h} above / below the horizon, azimuth {A}
    ({compass})" from `sunMoonPosition()` (same numbers as the moon path
    page); glossary `<dl>` for height and azimuth (owner rules 0022 / 0035).
  - **URL:** `&desc&laz&lalt&fov` (all or none, only with the camera),
    `&place` / `lat` / `lon` (once chosen, or whenever the link has a
    descent), `&big=1`.
  - **Layout:** the figure is at least 400 px high (was 320) so the sky
    has room under three preset chips on phones; the enlarge switch sits
    next to the place menu below the time controls (on the figure, four chips
    covered half the sky at 360 px).
  - **Tests:** `view.test.ts`, `pose.test.ts` (continuity, ends, smooth
    steps, antipode / zenith edge cases, projection), `sky.test.ts` (6
    dates/places both hemispheres: Sun / Moon within 0.1° of
    `sunMoonPosition()` and in the centre of a camera aimed at them; phase
    lighting; mirrored lit side in the south; sky colours), `compass.test.ts`,
    URL and shared location tests. E2E: wheel down to the ground and back
    (aria-label, canvas changes, no console errors), keyboard landing and
    look, preset + readout + enlarge + place + stored place + mouse look +
    link round trip, touch pinch (Pixel 7), axe on the surface view in all
    languages. The canvas screenshot helper now clips in page coordinates
    (it captured the wrong area once the page had scrolled).
    `@visual`: surface by day, at night with the Moon, Sydney (lit side on
    the left); the mobile space / Earth baselines were regenerated (taller
    figure). Repeated runs byte-stable.
  - **Bundle:** orrery chunk 599 kB minified / 150 kB gzip – at the 600 kB
    warning limit (→ 0030 performance budget).
  - **Review (Workflow 7):** texts read in de / en / fr / pl (GLOSSARY:
    Höhe / height / hauteur / wysokość, Azimut / azimuth / azimut / azymut;
    compass abbreviations from the common catalog; English sky words changed
    to "in daylight / in twilight / at night" so they read in the figure
    label). Screenshots: desktop de day / night / descent series, 360 px fr
    and pl full page, enlarge on/off, all six new baselines. Fixed: dark
    Sun disc inside its glow, late tilt, orbit lines in the sky, chips over
    the sky at 360 px, time controls pushed far down. Leftovers → 0030.
