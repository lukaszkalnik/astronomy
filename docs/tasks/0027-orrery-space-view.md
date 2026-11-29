# 0027 – 3D model: space view and time controls

- **Status:** done
- **Phase:** 4
- **Depends on:** 0025, 0026
- **Estimate:** L

Part of the epic **3D Sun–Earth–Moon model** (shared design: task 0025).

## Goal
The visitor sees the Sun, the Earth on its orbit and the Moon on its orbit at
the real positions for the chosen time, and can let time run to watch days,
months and the year pass. (Camera still fixed or minimal; interaction is
0028.)

## Requirements
1. **Bodies:**
   - Sun: emissive sphere with a soft glow; it is the light source.
   - Earth: textured sphere (day map) with night side darkened by the
     Sun's light (visible terminator), tilted axis drawn as a line through the
     poles, rotating with sidereal time (0026).
   - Moon: lit sphere, so its phase as seen from the Earth follows from the
     geometry (no faked phase).
2. **Orbits and references:** Earth's orbit (ellipse sampled from 0026 over
   one year), Moon's orbit around the Earth (sampled over one month, moving
   with the Earth), optionally ecliptic plane hint; line widths / colours with
   AA contrast against the background; information not by colour alone.
3. **Scale blend** as in 0025 (design 4): pure `scale.ts` with unit tests
   (monotonic, `s = 0` schematic sizes, `s = 1` true sizes, Moon always outside
   the Earth, Moon's orbit never inside the Sun); "not to scale" badge with the
   current factors, localized.
4. **Earth texture:** a public-domain / openly licensed map (e.g. NASA Blue
   Marble, Natural Earth raster) committed in the repo (webp, ≤ ~300 KB,
   licence file in an `assets/LICENSES/` folder), served from `'self'`;
   small enough to load fast on mobile. No third-party request.
5. **Time controls** (HTML controls next to the canvas, ≥ 44 px, keyboard
   operable, labelled): play / pause, speed presets (e.g. real time, 1 h/s,
   1 day/s, 1 week/s, 1 month/s – final list in this task), date and time
   input, "now". Shown date/time via `tx.fmt.*` in the device timezone.
   Reduced motion: starts paused.
6. Render loop only while playing or while the camera moves; stop when the tab
   is hidden / canvas off screen.
7. Readout of the current date and the Moon's phase name (via
   `moonPhaseName()` → catalog).
8. Replace the scaffold's test sphere (`render/testSphere.ts`). Leftover
   from 0025: its grid lines are drawn just above the surface and short bits
   peek past the silhouette; any line drawn on a body (graticule, equator,
   orbit crossing a body) must not show past the edge (e.g. depth offset /
   `polygonOffset` instead of a larger radius). `loop.ts` already pauses
   while hidden / off screen (requirement 6) – extend it for camera motion.

## Out of scope
Grab / zoom interaction (0028), surface view (0029), explanatory text and
figure labels beyond the badge (0030).

## Acceptance criteria
- [x] At a fixed date the Earth's position angle and the Moon's direction in
      the scene match 0026 (unit test of the scene-graph math)
- [x] New moon / full moon dates (`findLunarPhase`) show the Moon between
      Earth and Sun / behind the Earth (E2E or unit test)
- [x] Time controls change the scene; E2E with `page.clock`
- [x] `@visual` baselines (space view at a fixed date, desktop + Pixel 7)
- [x] 60 fps target checked on Pixel 7 emulation; bundle size recorded
- [x] Texts and screenshots reviewed (Workflow 7); `npm run check`, build,
      E2E green

## Open questions
- Exaggerate the Moon's orbital inclination (switch) so the nodes are
  visible? Decided: **no** for now (directions stay true); reconsider in 0030.

## Notes / log
- 2026-11-29 – done.
  - **Pure modules:** `scale.ts` (blend `s`, factors F^(1−s); schematic Sun
    ×25, Earth and Moon ×1500, Earth–Moon distance ×90 – chosen so the Earth
    is ~25 px and the Moon ~7 px wide on desktop; tests: monotonic, s = 0 / 1,
    Moon ≥ 2 Earth radii clear of the Earth at perigee, Moon's orbit never
    inside the Sun), `scene.ts` (layout from `earthHeliocentricAu`,
    `moonGeocentricAu`, `earthOrientation`; orbits sampled over one sidereal
    year / month starting at `tMs`, so the bodies lie on their lines;
    `moonPhaseAt`), `frame.ts` (`rotationToRenderFrame`: a three.js sphere's
    UV axes are `toRenderFrame` of the Earth-fixed axes, so the textured
    Earth turns exactly like `earthToEcliptic`; `fitDistanceAu` stop-gap),
    `state.ts` (speed presets, time range 1900–2100, stops at the end),
    `url.ts` (`?d=`), `timeInput.ts`.
  - **Rendering:** point light at the Sun without fall-off + faint ambient;
    Sun = unlit sphere + additive glow sprite (canvas gradient); Earth =
    Lambert + Natural Earth map; Moon = Lambert (phase from the light).
    Orbits: Earth solid, Moon dashed (not by colour alone) + legend under the
    figure. The test sphere's grid is gone: nothing is drawn on a body's
    surface any more, and lines crossing a body (orbits, axis) are depth-
    tested, so nothing peeks past a silhouette (0025 leftover).
  - **Earth texture:** Natural Earth I (shaded relief + water, public
    domain), 2048 × 1024 WebP q75 = 115 kB, `assets/earth.webp` + licence in
    `assets/LICENSES/`. NASA's server was not reachable from the container.
  - **Time controls:** play / pause, "now", speed (`<select>`: real time,
    1 h, 1 day [default], 1 week, 30 days per second), date + time inputs
    (device time zone, hint below). Reduced motion: starts paused. The
    address bar gets `?d=` once the visitor picks a moment or pauses (opening
    the page adds nothing). Readout (`<dl>`): date and time, Moon phase.
    Canvas `aria-label` states the moment, phase, scale and whether time
    runs. The play button changes its label (no `aria-pressed` any more).
  - **Bundle:** orrery main chunk 556 kB minified / 139 kB gzip (0025: 538 /
    133), + 115 kB texture. Other pages unchanged.
  - **Speed (Pixel 7 emulation, SwiftShader):** 60 fps at 1× CPU; with 4×
    CPU throttling 58 fps at 1 day/s and 54 fps at 30 days/s. First try
    (96 × 48 spheres, orbits resampled every 2 h / 1 day) gave 42 fps at 4×;
    profiling showed JS at ~5 %, so spheres went to 64 × 32 and the orbits
    are resampled every 1 day / 10 days.
  - **Tests:** unit tests for all pure modules (Earth position angle and
    Moon direction vs 0026, new / full moon geometry with `findLunarPhase`);
    E2E: time runs / pauses, speed, date, time, "now", phases of
    3 March 2026 (full moon) and 19 March 2026 (new moon), URL round trip and
    malicious `?d=`; `@visual` "scene: space view" (desktop + Pixel 7),
    stable over repeated runs. The scaffold baselines were removed.
  - **Review (Workflow 7):** read all new texts in de / en / fr / pl
    (readout label "Moment" → "Date and time" / « Date et heure » / „Data i
    godzina"); glossary rows for orbit, Earth's axis, not to scale.
    Screenshots de/fr/en at 1280 px, pl/fr at 360 px and Pixel 7, at new
    moon, full moon, equinox and solstice: no overlaps or cut-off text after
    giving each form field its own row on phones (the speed select was cut);
    the Earth faces the Sun with its lit side, Australia in daylight at
    01:23 UTC, the new moon sunward with its dark side to us. Leftovers →
    0028 (small scene on 360 px phones, blend distances, loop for camera
    motion) and 0030 (inclination switch, phase angle at ×90, strobing spin
    at fast speeds).
