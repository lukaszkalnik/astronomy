# 0037 – 3D model: planets in the sky, check on a real phone

- **Status:** todo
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
- [ ] Planets within the core's accuracy of JPL Horizons (unit test)
- [ ] Planets drawn and labelled; texts in de / en / fr / pl reviewed
- [ ] Phone check done (or the owner's result recorded)
- [ ] Screenshot review (Workflow 7); `@visual` baselines regenerated
- [ ] `npm run check`, build, E2E green; Roadmap updated

## Notes / log
