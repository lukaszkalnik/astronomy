# 0004 – Astronomy core library with unit tests

- **Status:** done
- **Phase:** 0
- **Depends on:** 0002, 0003 (guarded by 0007 smoke tests and 0019 screenshots)
- **Estimate:** M

## Goal
Turn the moved-as-is math into a clean, documented, fully unit-tested library in
`src/lib/astro/` that both pages share, verified against external reference data.

## Context
After 0002/0003 the math lives in `src/lib/astro/` but still mirrors the old
code (terse names, implicit units, duplicate constants e.g. obliquity in both
pages, two different `norm` functions). Models: Sun & Moon after Paul Schlyter's
"How to compute planetary positions" with main lunar perturbation terms;
sunset geometry analytical.

## Requirements
1. Public API with explicit units and JSDoc, e.g.
   - `julianDate(tMs)`, `localSiderealTimeDeg(tMs, lonDeg)`
   - `sunEcliptic(tMs)`, `moonEcliptic(tMs)` → `{ lonDeg, latDeg, distEarthRadii }`
   - `eclipticToEquatorial(…)`, `equatorialToHorizontal(…)`
   - `sunMoonPosition(tMs, latDeg, lonDeg)` (today's `pos()`)
   - `findLunarPhase(tMs, targetElongationDeg, direction)`
   - `moonPhaseName(illum, waxing)` returns a phase **key**
     (e.g. `"waxingCrescent"`), never a display string – texts come from
     `src/i18n/` (0014)
   - `sunsetGeometry(latDeg, declDeg)` (today's `geom()`)
2. Single source for shared constants (obliquity, deg↔rad, ms per day).
   Since 0003 the obliquity exists twice: `OBLIQUITY_DEG = 23.4392811`
   (J2000 constant, `declination.ts`, sunset page) and
   `23.4393 − 3.563e-7·d` (time-dependent, inline in `ephemeris.ts`, moon
   path). Decide one model (e.g. `obliquityDeg(jd)` + the J2000 constant for
   the timeless sunset explainer) and explain any change against the sunset
   fixtures (`tests/fixtures/sunset-legacy.json`). Also `angles.ts` now has
   both `RAD_PER_DEG` and `DEG_PER_RAD`, and `vec3.ts` has `normalize` –
   keep these as the shared helpers.
3. Unit tests:
   - characterisation tests from 0002/0003 still pass (or deviations explained)
   - ≥ 10 reference checks against external data, each with source and date in
     the test: full/new moon times (tolerance ±30 min), Sun & Moon
     altitude/azimuth for Köln and Sydney (±0.5° Moon, ±0.1° Sun), solar
     declination at solstices/equinoxes, sunset duration at the equator vs. 51° N
   - edge cases: polar day/night, lat = ±90°, azimuth wrap-around at 0/360°,
     year boundaries, DST change days in Europe/Berlin
   - coverage ≥ 90 % lines for `src/lib/**`
4. No DOM or `Date.now()` inside `src/lib/astro/` (enforce with an ESLint
   `no-restricted-globals` rule scoped to that folder).
5. Performance: `yearData` (≈ 365 × 288 evaluations) stays under ~50 ms on a
   laptop; add a simple Vitest `bench` to watch it.

## Out of scope
Improving the model (refraction etc. → 0011).

## Acceptance criteria
- [x] Both pages use only the public API of `src/lib/astro`
- [x] All tests green, coverage threshold met
- [x] A short `src/lib/astro/README.md` lists models, sources and accuracy
- [x] Pages visually unchanged

## Open questions
- ~~Branded unit types (`Deg`, `Rad`) – adopt or keep naming convention only?~~
  Naming convention only (see Notes).

## Notes / log
- **Public API:** `src/lib/astro/index.ts`. Pages and tests outside the
  folder may import only from there – ESLint `no-restricted-imports`
  (pattern `lib/astro/.+`) on `src/pages/**` and `tests/**`.
- **Purity rule:** ESLint for `src/lib/astro/**` forbids browser globals
  (`window`, `document`, `localStorage`, `performance`, `setTimeout`, …),
  `Date.now`, `new Date()` without arguments and `Math.random`. The security
  selectors of `no-restricted-syntax` are kept in a shared `securitySyntax`
  array because a later config block replaces the whole option.
  `localDayStartMs` still uses the runtime timezone (`new Date(tMs)`), which
  is an explicit input of the environment, not a clock.
- **Split:** `ephemeris.ts` → `sun.ts` (`sunEcliptic`, `sunElements`,
  `solarDeclinationDeg`) + `moon.ts` (`moonEcliptic`); `declination.ts` folded
  into `sun.ts`; new `obliquity.ts`. `eclipticToEquatorial` now takes
  `{lonDeg, latDeg}` and ε in **degrees**; `equatorialToHorizontal(eq, latDeg,
  lstDeg)` takes the sidereal time from `localSiderealTimeDeg(tMs, lonDeg)`.
  `sunEcliptic` additionally returns `distAu`.
- **Obliquity decision:** both models kept, one module. `obliquityDeg(tMs)`
  (Schlyter, linear, of date) for the moon path; `OBLIQUITY_J2000_DEG`
  (23.4392811°) for the timeless sunset explainer. Sunset fixtures therefore
  unchanged (bit-identical). The 18.6-year figure's own `23.44` literal for the
  Sun's solstice lines now uses `OBLIQUITY_J2000_DEG` (shift 0.0007°, far
  below a pixel; screenshots unchanged).
- **Renames:** `findPhase` → `findLunarPhase` (+ `LUNAR_PHASE_DEG` constants),
  `phaseName` → `moonPhaseName` returning a `MoonPhaseKey`; the German texts
  moved to `src/pages/moon-path/phaseNames.ts` (to the catalogs in 0014).
  `SunMoonPosition.k` and `DayMax.k` → `illuminatedFraction`. The two signed
  angle wraps (`normDeg(x + 180) − 180` in phases, `((x + 540) % 360) − 180`
  in `skyLabels.ts`) are now `wrapDeg180`. New helpers `sunEquatorial`,
  `moonEquatorial`, `moonElongationDeg` (the 18.6-year data no longer reads the
  raw ephemeris).
- **Branded types:** not adopted. Every value already carries its unit in
  the name, the API takes plain numbers from DOM/inputs, and brands would need
  casts at every page boundary. Revisit if a deg/rad mix-up ever slips through.
- **Reference data:** JPL Horizons API (USNO's API is not reachable from the
  cloud container), retrieved 2026-11-28; queries documented in
  `reference.test.ts`. 8 Sun + 8 Moon alt/az (Köln, Sydney, incl. azimuth
  wrap-around), 7 phase times, 4 solstice/equinox declinations, 3 sunset
  durations + 1 sunset azimuth. Observed errors: Sun ≤ 0.03°, Moon ≤ 0.04°,
  phases ≤ 7 min – well inside the required tolerances.
- **Coverage:** 100 % lines/branches in `src/lib/**`.
- **Performance:** `npm run bench` (`src/pages/moon-path/data.bench.ts`).
  Vitest 5 changed the API: `bench` comes from the test context
  (`test(…, async ({ bench }) => bench(name, fn).run())`). Under the Vitest
  module runner `yearData` takes ≈ 60 ms (same before and after this task;
  Vitest warns about export-getter overhead). Bundled with rolldown and run in
  Node 22 the same loop takes ≈ 22 ms – within the 50 ms goal. No CI gate
  (timing on shared runners would be flaky).
- **Checks:** `npm run check`, `npm run build`, coverage, E2E incl. all
  `@visual` screenshots (desktop + Pixel 7) green; no screenshot changed, so
  no baselines were regenerated. No dependencies added.
