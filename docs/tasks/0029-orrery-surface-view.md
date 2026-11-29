# 0029 – 3D model: observer on the Earth's surface

- **Status:** todo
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
- [ ] Continuous zoom from space to the surface and back (E2E: zoom steps,
      canvas changes, no console errors)
- [ ] Unit test: surface camera direction of Sun / Moon equals
      `sunMoonPosition()` within 0.1° at ≥ 4 dates/places
- [ ] `@visual` baselines: surface view by day, at night with Moon, southern
      hemisphere; desktop + Pixel 7
- [ ] Texts and screenshots reviewed (Workflow 7); `npm run check`, build,
      E2E green

## Notes / log
