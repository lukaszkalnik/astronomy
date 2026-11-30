# 0037 – 3D model: planets in the sky, check on a real phone

- **Status:** done (phone check moved to [0038](0038-orrery-real-phone-check.md))
- **Phase:** 4 (follow-up of 0036)
- **Depends on:** 0036
- **Estimate:** M

## Goal
The surface view's night sky shows the bright planets (Venus, Mars,
Jupiter, Saturn – often the brightest points in the sky, which a lay
visitor will look for), and the page's speed is checked on a real phone.

## Context
Task 0036 added the ~100 brightest stars (`src/lib/astro/brightStars.ts`,
`stars.ts`; drawn in `src/pages/orrery/render/sky.ts`) and decided against
planets there: they need new ephemerides in the core. The glossary row
"Stars" (`orrery.termStarsDef`) says the model does not show the planets –
change it when they come.

Performance: tasks 0030 and 0036 measured in the cloud container only
(SwiftShader = CPU rendering, Pixel 7 emulation, 4× CPU throttling: 0036
≈ 47 fps space view, ≈ 50 fps Earth close-up, ≈ 38 fps on the ground at
night with time running). Labels are laid out every frame while time runs
(≈ 0.5 ms in Node for the space view, 0.05 ms on the ground) and moved by a
CSS transform. A real device has not been tried – that needs the owner's phone.

## Requirements
1. **Planets:** heliocentric positions of Mercury … Saturn in
   `src/lib/astro` (e.g. Schlyter's elements and perturbations, the same
   source as the Sun and Moon), checked against JPL Horizons (alt/az from a
   place, tolerance as for the Moon); no new runtime dependency.
2. Draw them in the surface sky (point, brightness from the magnitude,
   visible in twilight like the bright stars), with a label in the figure
   (names in all four languages, glossary) and the readout if it fits.
   Update `orrery.termStarsDef` in all languages.
3. Optional: the planets in the space view (orbits would need a much larger
   scene – decide).
4. **Real phone (owner):** open the page on a real phone (system view with
   time running, Earth close-up, on the ground at night); if it stutters,
   lower the per-frame work (e.g. lay out labels every second frame while
   time runs, fewer orbit points) and note the result here.

## Out of scope
Faint stars, constellation lines, the Milky Way.

## Acceptance criteria
- [x] Planets within the core's accuracy of JPL Horizons (unit test)
- [x] Planets drawn and labelled; texts in de / en / fr / pl reviewed
- [ ] Phone check done (or the owner's result recorded) → needs the owner's
      phone, moved to [0038](0038-orrery-real-phone-check.md)
- [x] Screenshot review (Workflow 7); `@visual` baselines regenerated
- [x] `npm run check`, build, E2E green; Roadmap updated

## Notes / log
- 2026-11-30 – done (except the phone check, req. 4 → 0038).
  - **Core (req. 1):** `src/lib/astro/planets.ts` – Schlyter's mean
    elements of date for Mercury … Saturn, Kepler's equation (Newton), the
    Jupiter–Saturn perturbations, magnitudes from r, Δ and the phase angle
    (+ Saturn's rings). `planetHeliocentricAu`, `planetGeocentric` (vector +
    magnitude), `planetPosition` (alt / az, position.ts). Geometric: no light
    time / aberration, no parallax (all < 0.01°). `referencePlanets.test.ts`:
    50 Horizons rows (5 planets × Köln / Sydney × 5 dates 2026 + 2030,
    airless): observed ≤ 0.03° in position, ≤ 0.23 mag (tolerance 0.5° /
    0.3 mag). No new dependency.
  - **Sky (req. 2):** `Sky.planets` (sky.ts, same frame as stars), drawn as
    one point each (render/sky.ts): brightness as the stars
    (`starBrightness` – they come out at dusk with them), size 6 / 5 / 4 px
    by magnitude (< −1, < 1, else), warm white, Mars orange-red
    (`--sky-planet`, `--sky-planet-mars`). Labelled (`planet.<key>`, after
    Sun and Moon, brightest first) once above the horizon and at least 0.3
    bright (`planetLabelled`). Readout row "Planets: above the horizon: …"
    (`fmt.list`, Intl.ListFormat – new in `src/lib/format.ts`); the figure's
    aria-label names the planets that shine (plural message). Glossary row
    "Planets" (what they are, why they move, Venus and Jupiter the
    brightest); "Stars" no longer says the planets are missing. Names in
    GLOSSARY.md.
  - **Space view (req. 3):** decided against: the orbits out to Saturn need
    a scene ~10× larger than the Earth's orbit, which would turn the
    whole-system view into a different explainer (and the planets would be
    invisible dots at the current scale). The planets belong to the sky.
  - **Layout:** the extra readout row pushed "play" so far down on a Pixel 7
    that the figure left the screen when it was tapped – and the loop pauses
    off screen, so time did not run (two mobile E2E tests caught it). The
    time controls now sit right under the figure, the readout after them.
  - **Performance (container, Pixel 7 emulation, 4× CPU throttling, time
    running at an hour per second):** 48 fps system view, 34 fps on the
    ground at night with two planets labelled (0036: 38 – within the spread
    of these runs, or the planet labels' layout; to be judged on the real
    phone, 0038).
  - **Tests:** core (Horizons), sky (planets match `planetPosition` ±0.1°,
    label threshold, Saturn Nov. 2026), label spots (planet at night before
    compass, none by day), format (`list`), E2E (labels, readout, aria-label
    on 21 Feb. 2028, Venus and Saturn), `@visual` new
    `scene-surface-planets.png` (desktop + mobile), `scene-surface-south.png`
    regenerated (Jupiter now in the Sydney sky) – reviewed, stable on
    repeat. E2E incl. `@visual` 302 passed.
  - **Review (Workflow 7):** night sky with Venus + Saturn (de 1280, fr 360),
    Mars + Jupiter + Moon (pl 360), dusk (en), Saturn 2026 (pl); readout
    de / fr; glossary pl / fr at 360 px; texts read in all four languages
    (fr with U+202F before ":", pl plurals one / few / many). Found: Venus
    (−4) and Saturn (+0.5) look alike apart from 1 px – acceptable, the
    labels name them; kept.
