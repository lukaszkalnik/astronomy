# 0026 – 3D model: heliocentric positions and Earth orientation in `src/lib/astro`

- **Status:** done
- **Phase:** 4
- **Depends on:** 0025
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
- [x] Functions above exported, documented, unit-tested
- [x] Consistency test with `sunMoonPosition()` green for ≥ 6 date/place pairs
      (incl. southern hemisphere and a polar latitude)
- [x] Horizons reference test green
- [x] `npm run check` green; README updated

## Notes / log
- 2026-11-29 – done. New modules in `src/lib/astro`: `mat3.ts` (`Mat3`
  row-major, rotations about x / z), `bodies.ts` (AU, Earth / Sun / Moon radii
  with sources), `vectors.ts` (`eclipticToCartesian` and inverse,
  `sunGeocentricAu`, `earthHeliocentricAu`, `moonGeocentricAu`,
  `AU_PER_EARTH_RADIUS`), `earthOrientation.ts` (`earthOrientation`,
  `observerFrame`, `horizontalInFrame`); `vec3.ts` gained `add`, `sub`,
  `length`. All exported from `index.ts`, README table and accuracy updated.
- Decisions: `earthOrientation()` returns the Earth-fixed → ecliptic matrix
  (`Rx(−ε) · Rz(GMST)`), the axis vector, the rotation angle (= GMST) and ε.
  Earth-fixed frame: x → (0° N, 0° E), z → North Pole. Spherical Earth of
  the WGS 84 equatorial radius, which is also Schlyter's unit for the Moon's
  distance and the radius the moon path page's parallax assumes – so the
  topocentric Moon vector needs no extra parallax model. Added
  `horizontalInFrame(frame, d)` (alt/az of a direction) for the consistency
  test and for the surface view in 0029.
- Consistency (8 date/place pairs incl. Sydney, McMurdo 77.85° S,
  Longyearbyen 78.22° N, Quito, Honolulu, 2030): Sun < 1e-9°, Moon ≤ 0.008°
  (the residual is the first-order parallax formula in `sunMoonPosition`).
- Horizons (`referenceVectors.test.ts`, retrieved 2026-11-29, J2000 ecliptic
  vectors precessed to the date by the general precession in longitude):
  Earth ≤ 0.004° and ≤ 4e-5 AU, Moon ≤ 0.04° and ≤ 0.15 % in distance.
- Bug fix found on the way: `normDeg(-1e-15)` returned 360 (float rounding of
  `r + 360`); now 0, with a test. No visible change on the pages.
- No UI change, so no text / screenshot review and no E2E run were needed;
  `npm run check`, coverage (src/lib 99.5 % lines) and `npm run build` green.
