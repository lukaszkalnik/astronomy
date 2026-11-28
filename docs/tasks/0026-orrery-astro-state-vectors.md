# 0026 – 3D model: heliocentric positions and Earth orientation in `src/lib/astro`

- **Status:** todo
- **Phase:** 3
- **Depends on:** 0004 (can run in parallel with 0025)
- **Estimate:** M

Part of the epic **3D Sun–Earth–Moon model** (shared design: task 0025).

## Goal
Pure, tested functions that give the 3D scene everything it needs at a time
`tMs`: where the Earth and Moon are, how the Earth is tilted and rotated, and
where an observer on its surface stands and looks – consistent with the
alt/az the moon path page already shows.

## Context
`sunEcliptic(tMs)` gives the Sun's geocentric ecliptic longitude / latitude
and distance in AU; `moonEcliptic(tMs)` the Moon's in Earth radii. Frames and
conventions: task 0025 "Shared design", `src/lib/astro/README.md`.

## Requirements
1. `eclipticToCartesian({ lonDeg, latDeg }, dist): Vec3` (and the inverse if
   needed) – ecliptic frame, x → vernal equinox, z → ecliptic north.
2. `earthHeliocentricAu(tMs): Vec3` = −(geocentric Sun vector) in AU.
3. `moonGeocentricAu(tMs): Vec3` (Earth radii → AU via a named constant
   `EARTH_RADIUS_KM`, `AU_KM`); Sun / Earth / Moon radii as named constants
   with source.
4. `earthOrientation(tMs)`: axis direction (ecliptic frame, from
   `obliquityDeg(tMs)`) and the rotation angle of the prime meridian (from
   GMST / `localSiderealTimeDeg` at lon 0), returned as a rotation matrix or
   basis vectors (`Mat3` type added next to `vec3.ts`).
5. `observerFrame(tMs, latDeg, lonDeg)`: observer position on the Earth's
   surface (geocentric, AU) and local basis vectors (east, north, up / zenith)
   in the ecliptic frame.
6. **Consistency test (key test):** for several dates and places, the
   direction to the Sun and Moon expressed in `observerFrame` gives the same
   altitude / azimuth as `sunMoonPosition()` (Moon: topocentric) within
   0.05°. This guarantees the surface view and the moon path page agree.
7. Reference tests against JPL Horizons vectors (`EPHEM_TYPE=VECTORS`,
   ecliptic of date or J2000 with documented conversion, `CENTER=@10` for the
   Earth, `@399` for the Moon) with tolerances matching the model (Earth
   position ~0.01°, Moon direction ~0.5°, Moon distance ~1 %); query and
   retrieval date recorded in the test.
8. Exported from `index.ts` with JSDoc and units; README module table
   updated. Coverage of `src/lib` stays ≥ 90 %.

## Out of scope
Rendering; light-time, aberration, nutation (below the model accuracy).

## Acceptance criteria
- [ ] Functions above exported, documented, unit-tested
- [ ] Consistency test with `sunMoonPosition()` green for ≥ 6 date/place pairs
      (incl. southern hemisphere and a polar latitude)
- [ ] Horizons reference test green
- [ ] `npm run check` green; README updated

## Notes / log
