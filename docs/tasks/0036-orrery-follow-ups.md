# 0036 – 3D model: follow-ups after the epic

- **Status:** done
- **Phase:** 4 (follow-up of the epic 0025–0030)
- **Depends on:** 0030
- **Estimate:** M

## Goal
Smooth out what the 3D model's epic left rough: the landing, the sky, the
camera near the Sun and a few label spots. Nothing here blocks the page; it
is usable and explained as of 0030.

## Context
Leftovers recorded in tasks 0027–0030 (see their "Notes / log"). Labels:
`src/pages/orrery/labelSpots.ts` / `labelPlacement.ts` / `figureLabels.ts`;
descent: `pose.ts`, `render/sky.ts`; camera limits: `camera.ts`.

## Requirements
1. **Descent:** the Earth's map is blurry close up, and while the surface
   scene fades in, its horizon and the space scene's limb (seen from 10–40 km,
   64 × 32 sphere) do not quite meet. Make the hand-over seamless (e.g. a
   finer sphere only near the end, or match the horizon dip) and decide on a
   short "landing" hint.
2. **Sky:** sky and ground colours are first drafts (day / twilight / night
   gradient, glow); no stars. Review the colours against photos; consider a
   few bright stars and planets (positions from the core, no new runtime
   dependency).
3. **Camera in the Sun:** circling the Earth at 0.6–1 AU with the camera on
   the Sun's side can put the camera inside the enlarged Sun (rare; the Sun
   is not drawn from inside). Keep the camera out of the Sun (e.g. limit the
   distance in that direction), with a unit test.
4. **Label spots:** an orbit's label may sit next to the other orbit's line
   (e.g. "Moon's orbit" left of the small Moon ellipse on phones reads as if
   it named the Earth's orbit). Prefer spots on the outer side of the orbit,
   away from the other line; the Earth's orbit label is often missing in the
   close-up views (its line leaves the figure) – fine, or anchor it where the
   line is on screen.
5. **Performance on real phones:** the 0030 budget was measured in the cloud
   container (SwiftShader, CPU rendering); check fps on a real phone and
   lower the label work per frame if needed (labels are laid out every frame
   while time runs).

## Out of scope
Exaggerating the Moon's 5.1° orbital tilt (decided against in 0027 and
again in 0030: directions stay true, the "18.6 years" view looks edge-on).

## Acceptance criteria
- [x] Each requirement done or decided (with the reason) in the notes
- [x] Screenshot review (Workflow 7); `@visual` baselines regenerated if the
      scene changes
- [x] `npm run check`, build, E2E green; Roadmap updated

## Notes / log
- 2026-11-30 – done.
  - **Descent (req. 1):** the surface scene's horizon (ground edge, horizon
    line, compass labels) now lies as low as the Earth's limb seen from the
    camera (`horizonDipDeg` = acos(R / (R + h)), `pose.horizonDipDeg`) while
    it fades in (0.75 … 0.92 of the descent, was 0.75 … 1), then rises to the
    level for the landing (0.92 … 1, the space scene already hidden) – before,
    the two horizons showed 4–8° apart. The Earth uses a 256 × 128 sphere on
    the way down (built on first descent; the 64 × 32 one lies up to 8 km
    inside the true sphere, ≈ 1° of limb error), and its map gets anisotropic
    filtering (≤ 8×), sharper towards the limb. Blurry close-ups of the map:
    kept – a sharper map would cost ≈ 0.5 MB more download for a few frames
    the fade mostly covers. **Landing hint:** decided against an extra text –
    the horizon rising into place reads as the landing, and the readout, the
    place menu and the aria-label already say where you stand (a timed
    message would also need its own reduced-motion / screen-reader handling).
  - **Sky (req. 2):** colours checked against twilight photos: the orange
    glow was all round the horizon; now it is local to the Sun's side
    (towardsSun², wider and stronger), the rest of the twilight horizon is a
    cool lavender-grey (`--sky-twilight-horizon`), zenith a little lighter.
    Day and night colours kept. **Stars:** the ~100 brightest (V ≤ 2.5, plus
    the Plough, Cassiopeia, Orion and Southern Cross down to 3.4) from the
    Yale Bright Star Catalogue (`src/lib/astro/brightStars.ts`, generated
    once from bsc5-short.json – CDS / VizieR are blocked from the container),
    directions of date in `stars.ts` (J2000 → ecliptic, precession in
    longitude), tested against rigorous precession (Meeus 21.2–21.4) within
    0.05° for 2000–2050. Drawn as round points in three sizes, warm colour
    for cool stars; they come out between Sun −3° and −12°, brightest first
    (`starVisibility`, `starBrightness`). Glossary row "Stars" in all four
    languages (it says the planets are not shown). **Planets:** not done –
    they need new ephemerides in the core → [0037](0037-orrery-planets-and-phone-check.md).
  - **Camera in the Sun (req. 3):** `keepOutOfSun` (camera.ts) shortens the
    distance, in the same direction, to just outside 1.5 radii of the Sun as
    drawn (bisection in log distance: the Sun's size and the target change
    with the distance); the rig applies it every frame in orbit, so zooming
    out and time moving the Earth both stop in front of the Sun. Unit tests
    (sunward cameras at 0.6–1.2 AU, unchanged cameras elsewhere).
  - **Label spots (req. 4):** orbit labels try the points farthest from the
    other orbit's line first, and at each point first the box outside the
    orbit (away from its centre on screen). A candidate not clearly nearer
    its own line (by a label's height) is turned down (`accept` on the
    request, checked lazily by `placeLabels` – the check is the costly part)
    – better no label than one that names the wrong line: on a 360 px phone
    the whole-system "Moon's orbit" label is now often hidden (the small
    ellipse sits on the Earth's orbit). When none of the usual points of an
    orbit is on screen (close-ups), points of its line that are in view are
    used: the Earth's orbit is labelled in the Earth close-up again.
  - **Performance (req. 5):** labels move by a CSS transform and are touched
    only when they change (no page layout per frame). Label work per frame
    in Node: space view 0.29 → 0.41 ms, Earth close-up 0.12 → 0.18 ms, ground
    0.05 ms. Container, Pixel 7 emulation, 4× CPU throttling, time running:
    47 fps space view, 50 fps Earth close-up, 38 fps on the ground at night
    with stars (0030: 47 / – / 33). Real phone: needs the owner's device →
    [0037](0037-orrery-planets-and-phone-check.md).
  - **Tests:** camera (`keepOutOfSun`), pose (dip, fade schedule), label
    spots (outside box, line distance, phone / desktop orbit labels, close-up
    fallback), placement (`accept`), sky (stars), core (`stars.test.ts`).
    `build/hardcodedStrings.test.ts` treats `translate(` as CSS. `@visual`:
    space view and Earth close-up (desktop + mobile), surface day (mobile,
    labels now by transform) and both night baselines (deleted first – the
    stars stayed inside the tolerance) regenerated and reviewed; repeated
    runs stable. E2E incl. `@visual` 293 passed.
  - **Review (Workflow 7):** descent series 0.6 … 1 (horizon meets the
    limb), day / sunset / dusk west and east / night skies, camera at the
    Sun, fr / pl at 360 px (system view, night, dusk, descent, glossary).
    Texts read in de / en / fr / pl ("Great Bear" instead of "Plough" so en
    and en-US agree; French with "vous" and U+202F before ";"). Found and
    fixed: the Moon's-orbit label at the crossing of the two orbits in the
    close-up (first margin too small), a coarse-line shortcut that misjudged
    close-ups.

