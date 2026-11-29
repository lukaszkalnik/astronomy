# 0027 – 3D model: space view and time controls

- **Status:** todo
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
- [ ] At a fixed date the Earth's position angle and the Moon's direction in
      the scene match 0026 (unit test of the scene-graph math)
- [ ] New moon / full moon dates (`findLunarPhase`) show the Moon between
      Earth and Sun / behind the Earth (E2E or unit test)
- [ ] Time controls change the scene; E2E with `page.clock`
- [ ] `@visual` baselines (space view at a fixed date, desktop + Pixel 7)
- [ ] 60 fps target checked on Pixel 7 emulation; bundle size recorded
- [ ] Texts and screenshots reviewed (Workflow 7); `npm run check`, build,
      E2E green

## Open questions
- Exaggerate the Moon's orbital inclination (switch) so the nodes are
  visible? Decide here; if yes, the badge says so.

## Notes / log
