# `src/lib/astro` – astronomy core

Pure functions for the Sun and Moon positions and the sunset geometry used by
both pages. No DOM, no browser globals, no clock: time is always passed in
(enforced by ESLint for this folder). Pages import only from the public API in
[`index.ts`](index.ts) (`import { … } from "../../lib/astro"`); the modules
behind it are internal (also enforced by ESLint).

## Conventions

- Time: Unix ms (`tMs`). Julian date `jd = tMs / 86 400 000 + 2 440 587.5`.
  UT is used throughout (TT − UT ≈ 70 s is below the model accuracy).
- Angles in degrees unless the name says otherwise (`…Rad`).
- Azimuth from North, clockwise (N 0°, E 90°, S 180°, W 270°), range [0, 360).
- Geographic longitude east positive, latitude north positive.
- Units are named in identifiers (`altDeg`, `distEarthRadii`), not branded
  types (decision in task 0004).

## Modules and models

| Module | Contents | Model / source |
|--------|----------|----------------|
| `angles.ts` | `RAD_PER_DEG`, `DEG_PER_RAD`, `normDeg` [0, 360), `wrapDeg180` [−180, 180) | – |
| `time.ts` | ms constants, `julianDate`, `schlyterDay`, `localDayStartMs` (runtime timezone) | – |
| `obliquity.ts` | `OBLIQUITY_J2000_DEG` (23.4392811°), `obliquityDeg(tMs)` | Meeus ch. 22 (J2000 constant); Schlyter (linear, of date) |
| `sun.ts` | `sunEcliptic`, `solarDeclinationDeg(λ)` | Schlyter: mean elements + Kepler's equation |
| `moon.ts` | `moonEcliptic` | Schlyter: mean elements, Kepler's equation, main perturbations in longitude, latitude and distance |
| `coords.ts` | `eclipticToEquatorial`, `localSiderealTimeDeg`, `equatorialToHorizontal` | Rotation by ε; GMST after Meeus eq. 12.4 |
| `position.ts` | `sunEquatorial`, `moonEquatorial`, `moonElongationDeg`, `sunMoonPosition` | Topocentric parallax of the Moon in altitude; illuminated fraction from the elongation |
| `phases.ts` | `findLunarPhase`, `LUNAR_PHASE_DEG`, `moonPhaseName` (returns a key, e.g. `"waxingCrescent"`) | Phase = elongation in ecliptic longitude 0/90/180/270° |
| `sunsetGeometry.ts` | `sunsetGeometry(φ, δ)` (`ok` / `night` / `midnight`), `sunVector`, `sunPathTangent`, `SUN_DIAMETER_DEG` | Analytical spherical astronomy, centre of the disc |
| `vec3.ts` | `dot`, `cross`, `normalize`, `scale`, `add`, `sub`, `length` | – |
| `mat3.ts` | `Mat3` (row-major), `mulMat3Vec3`, `mulMat3`, `transposeMat3`, `rotationXMat3`, `rotationZMat3`, `IDENTITY_MAT3` | Active rotations, right-hand rule |
| `bodies.ts` | `AU_KM`, `EARTH_RADIUS_KM`, `SUN_RADIUS_KM`, `MOON_RADIUS_KM` | IAU 2012 B2 (AU), WGS 84 (Earth, equatorial), IAU 2015 B3 (Sun), IAU WGCCRE 2015 (Moon) |
| `vectors.ts` | `eclipticToCartesian`, `cartesianToEcliptic`, `sunGeocentricAu`, `earthHeliocentricAu`, `moonGeocentricAu`, `AU_PER_EARTH_RADIUS` | Schlyter's Sun and Moon as Cartesian vectors (ecliptic of date, AU) |
| `earthOrientation.ts` | `earthOrientation` (axis, rotation angle = GMST, Earth-fixed → ecliptic `Mat3`), `observerFrame` (position, east / north / up), `horizontalInFrame` | Rotation by GMST about the axis, then by −ε; spherical Earth (same as the Moon's parallax) |
| `brightStars.ts` | `BRIGHT_STARS`: ~100 stars ≤ 2.5 mag (+ Plough, Cassiopeia, Orion, Southern Cross ≤ 3.4), J2000 RA / Dec, magnitude, warm colour | Yale Bright Star Catalogue, 5th ed. (Hoffleit & Warren 1991) |
| `planets.ts` | `PLANETS`, `planetHeliocentricAu`, `planetGeocentric` (vector + magnitude); `planetPosition` (alt / az, in `position.ts`) | Schlyter: mean elements of date, Kepler's equation, Jupiter–Saturn perturbations, magnitude from distances and phase angle (+ Saturn's rings); geometric, no light time |
| `stars.ts` | `starDirection`, `brightStarDirection` (unit vector, ecliptic of date), `PRECESSION_DEG_PER_YEAR` | J2000 equatorial → ecliptic, general precession 50.29″/yr in longitude (Meeus ch. 21); no proper motion, aberration, nutation |

**3D frame (orrery, task 0026):** ecliptic of date, right-handed, x towards
the March equinox, z towards the ecliptic north pole, lengths in AU. The Earth
is at `earthHeliocentricAu(t)` from the Sun; the Moon at `moonGeocentricAu(t)`
from the Earth. `horizontalInFrame(observerFrame(t, φ, λ), d)` turns a
direction into altitude / azimuth and agrees with `sunMoonPosition` (Moon:
`moonGeocentricAu − positionAu`, topocentric) to < 0.01°
(`earthOrientation.test.ts`); the Moon's residual is the first-order
parallax formula `asin(1/r)·cos(alt)` of `sunMoonPosition`, which the exact
vector difference does not need.

Which obliquity where: the Moon path page (real dates) uses `obliquityDeg(tMs)`;
the sunset explainer (no date, only the Earth's position λ on its orbit) and the
Sun's solstice lines in the 18.6-year figure use `OBLIQUITY_J2000_DEG`. The two
differ by 2 × 10⁻⁵° in 2000 and by 0.0035° in 2026.

Sources:

- Paul Schlyter, *How to compute planetary positions*,
  https://stjarnhimlen.se/comp/ppcomp.html
- Jean Meeus, *Astronomical Algorithms*, 2nd ed., Willmann-Bell 1998.

## Accuracy

Checked against JPL Horizons for 2026 (`reference.test.ts`, airless,
topocentric for Köln and Sydney; `referenceVectors.test.ts`, geometric
ecliptic J2000 vectors precessed to the date):

| Quantity | Observed error | Test tolerance |
|----------|----------------|----------------|
| Sun altitude / azimuth | ≤ 0.03° | 0.1° |
| Moon altitude / azimuth (topocentric) | ≤ 0.04° | 0.5° |
| Full / new / quarter moon times | ≤ 7 min | 30 min |
| Solar declination at solstices / equinoxes | ≤ 0.01° | 0.1° |
| Sunset duration (disc diameter / rate of descent) | < 1 % | 1 % |
| Earth heliocentric direction / distance (vectors, 2026 + 2030) | ≤ 0.004° / ≤ 4 × 10⁻⁵ AU | 0.01° / 10⁻⁴ AU |
| Moon geocentric direction / distance (vectors) | ≤ 0.04° / ≤ 0.15 % | 0.5° / 1 % |
| 3D observer frame vs. `sunMoonPosition` (Sun / Moon) | < 10⁻⁹° / ≤ 0.008° | 0.05° |
| Planet alt / az, Mercury … Saturn, 2026 + 2030 (`referencePlanets.test.ts`) | ≤ 0.03° | 0.5° |
| Planet magnitude vs. Horizons APmag | ≤ 0.23 | 0.3 |
| Star alt / az vs. rigorous precession (Meeus 21.2–21.4), 2000–2050 (`stars.test.ts`) | < 0.05° | 0.05° |

Not modelled: atmospheric refraction (≈ 0.57° at the horizon, makes the Sun
and Moon rise earlier and set later – task 0011), nutation, aberration, light
time, the Moon's azimuth parallax. The mean elements are linear in time, so the
accuracy degrades slowly far from the year 2000; it is verified for 2026 only.

## Tests

- `legacy.test.ts`, `sunsetLegacy.test.ts`, `../../pages/moon-path/data.test.ts`:
  characterisation – identical numbers to the legacy inline scripts.
- `reference.test.ts`, `referenceVectors.test.ts`: external reference values
  (JPL Horizons) with source and retrieval date.
- Module tests (`*.test.ts`): edge cases – poles, polar day/night, azimuth
  wrap-around, year boundaries, DST change days in Europe/Berlin.
- Performance: `npm run bench` (`src/pages/moon-path/data.bench.ts`).
