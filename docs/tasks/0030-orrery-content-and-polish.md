# 0030 – 3D model: explanations, labels, accessibility and performance

- **Status:** done
- **Phase:** 4
- **Depends on:** 0029
- **Estimate:** M

Part of the epic **3D Sun–Earth–Moon model** (shared design: task 0025).

## Goal
The 3D model becomes an explainer: short texts and figure labels tell the lay
visitor what they see and what to try; it is accessible and fast.

## Requirements
1. **Text** (all four languages, GLOSSARY terms, every term and angle defined
   where it first appears – owner rules 0022 / 0023): what the model shows,
   that sizes / distances are exaggerated in the space view and why, and
   "things to try" with buttons that set time / speed / camera, e.g.:
   one day (Earth's rotation → Sun rise and set), one month (Moon phases from
   space and from the ground), one year (axis tilt → seasons, link to the
   sunset page), nodes and the 18.6-year cycle (link to the moon path page).
2. **Labels in the 3D scene** (text drawn screen-space, never on top of each
   other or of the bodies; long fr / pl strings fit): Sun, Earth, Moon,
   Earth's axis, Earth's orbit, Moon's orbit, horizon directions; terms like
   ecliptic, terminator explained in the text and labelled in the scene.
3. **Accessibility:** canvas `aria-label` updated (throttled) with a summary
   of the current view (date, view mode; on the surface: Sun / Moon altitude
   and azimuth); all controls keyboard operable; nothing encoded by colour
   alone; WCAG AA contrast of labels; reduced motion respected everywhere.
4. **Performance:** budget recorded (JS + texture size, first render time,
   fps on Pixel 7 emulation with CPU throttling); lazy-load the texture.
5. **Site integration:** nav entry (`src/content/explainers.ts`); if the
   header nav can then no longer show all explainers, resume the parked
   landing page 0013 first (card + thumbnail via its registry and
   `npm run thumbnails`); README lists the new explainer;
   Roadmap epic marked done.

Leftovers from 0027 (to decide / do here):
- Optional switch to exaggerate the Moon's 5.1° orbital inclination, so the
  nodes (eclipses) become visible – decided against in 0027 (directions stay
  true); reconsider with the explanations. If added, the badge says so.
- In the space view the Moon's distance is enlarged ×90, so the phase angle
  in the scene differs from the real one by up to ≈ 13° (at the quarters);
  the readout uses the real phase. Mention in the "not to scale" explanation.
- At "1 week / 30 days per second" the Earth turns 7–30 times per second,
  faster than the frame rate: its spin looks random (stroboscope effect).
  Explain, or freeze / blur the spin above some speed.

Leftovers from 0028 (to decide / do here):
- The camera may pass through the (enlarged) Sun: circling the Earth at
  0.6–1 AU with the camera on the Sun's side puts it inside the Sun's glow
  (the Sun sphere is not drawn from inside). Keep the camera out of the Sun
  (e.g. limit the distance in that direction) or accept and explain.
- On desktop the mouse wheel over the figure zooms instead of scrolling the
  page (OrbitControls takes the wheel). The figure is at most 75 % of the
  window height, so there is always page outside it; reconsider (e.g. a
  hint, or zoom only after a click on the figure) with the final texts.
- The "how to move the view" help (list under the time controls) and the
  scale sentence are first drafts; fold them into the final explanations.

Leftovers from 0029 (to decide / do here):
- The orrery chunk is 599 kB minified (150 kB gzip), right at the 600 kB
  warning limit: part of the performance budget (e.g. split the surface
  scene, or raise the limit with a reason).
- On phones the preset chips cover the lower part of the figure, where the
  compass letters on the horizon often are; the HTML horizon labels do not
  avoid the chips, the Sun / Moon or each other (use the label rules of
  requirement 2).
- The descent is a first version: the Earth's map is blurry close up, and
  while the surface scene fades in, its horizon and the space scene's limb
  (seen from 10–40 km, 64 × 32 sphere) do not quite meet. Check how it feels
  with the final texts; maybe a short "landing" hint.
- The surface aria-label is long (place, direction, sky, Sun, Moon) and
  updates every frame while time runs (requirement 3: throttle).
- Sky colours (day / twilight / night gradient, twilight glow) and ground
  colours are first drafts; no stars yet (out of scope of 0029).

## Acceptance criteria
- [x] Text review in de, en (+ en-US), fr, pl (Workflow 7)
- [x] Screenshot review: space view, Earth view, surface by day / night, at
      desktop and 360 px, fr and pl; labels never overlap
- [x] axe check of the page without serious violations
- [x] `@visual` baselines regenerated and reviewed
- [x] `npm run check`, build, E2E green; README, CLAUDE.md, Roadmap updated

## Notes / log
- 2026-11-30 – done.
  - **Labels in the figure (req. 2):** HTML over the canvas (crisp in every
    language), one layer for both scenes (`figureLabels.ts`, replaces
    `skyLabels.ts`). Space: Sun, Earth, Moon, Earth's axis (from 14 px Earth
    radius), Earth's orbit "(ecliptic)", Moon's orbit, and close to the Earth
    (≥ 60 px) the day–night line and "Your place". Surface: Sun, Moon (when
    up), compass points (main first), altitude degrees (every 45°).
    `labelSpots.ts` (pure) turns the scene into candidate boxes (right, left,
    above, below, then diagonals; orbits: several points along the line);
    `labelPlacement.ts` (pure, on `src/lib/labelLayout.ts`) takes the first
    free one per label in priority order, clear of other labels, the bodies'
    discs (a body's own features may lie on it), the preset chips and the
    badge; lines are avoided where possible; no free spot ⇒ hidden. Labels
    sit on a dark see-through plate: AA contrast on the bright day sky and
    the Sun's glow (white text on the light sky was ≈ 1.6:1 before).
  - **Phones:** the preset chips moved below the view (≤ 560 px): on the
    figure they wrapped to two rows over the horizon, so the compass labels
    had no room (0029 leftover).
  - **Text (req. 1):** final eyebrow, status section removed. New sections:
    "Things to try" (cards with buttons: one day from space / from the
    ground, one month from above, one year, 18.6 years edge-on; links to the
    sunset and moon path pages), "What the model shows" with a glossary
    (`<dl>`: ecliptic, Earth's axis, day–night line, Moon's orbit, nodes,
    Moon phase), why the model is not to scale (true sizes, what is
    enlarged, directions true, the Moon's phase angle off by up to ≈ 13° at
    the quarters while the readout is real – 0027 leftover) and why the
    Earth's spin looks odd at 1 week / 30 days per second (stroboscope – 0027
    leftover: explained rather than frozen). Zoom hint: the wheel zooms only
    over the figure and scrolls the page beside it (0028 leftover: kept,
    hinted). Glossary rows added (terminator, node, observer's place).
  - **Tours (`tours.ts`):** each button sets view + speed and lets time run
    (also with reduced motion: it is the visitor's own action), then scrolls
    the figure into view. "One day" looks from 90° clockwise of the Sun,
    where the boundary in front is the *morning* one (first try showed the
    evening side; unit test: at sunrise the observer faces the camera, in
    Cologne and Sydney).
  - **Moon's tilt (0027 leftover):** not exaggerated – directions stay true;
    the 18.6-year view is nearly edge-on and the text says the tilt is small.
  - **Camera in the Sun (0028 leftover):** rare (camera exactly on the Sun's
    side at 0.6–1 AU), not fixed here → 0036.
  - **Accessibility (req. 3):** while time runs the aria-label changes at
    most once a second (the latest text follows when the wait is over); a
    change while time stands still is written at once. axe: zero violations
    (all languages, incl. surface view). Labels `aria-hidden` (the aria-label
    says the same). Nothing by colour alone (labels name the lines too).
  - **Performance (req. 4), budget:** three.js its own chunk (569 kB min /
    140 kB gzip; budget: < 600 kB, the warning limit), page code 36 kB
    (14 kB gzip), Earth map 115 kB WebP – loaded after the first frame
    (`TextureLoader`, already lazy; `data-ready` marks it), fonts 81 kB.
    Pixel 7 emulation, 4× CPU throttling, in the cloud container
    (SwiftShader = CPU rendering, so a pessimistic bound): first frame with
    the map 1.7 s (system view) / 1.3 s (surface); 47 fps in the space view,
    33 fps on the ground with time running. Real-phone check → 0036.
  - **Site (req. 5):** the nav entry exists since 0025; at 360 px it still
    shows all three explainers on two rows – 0013 stays parked (owner to
    decide, see Roadmap). README updated; epic marked done.
  - **E2E:** labels name the bodies and never overlap each other or the
    chips (fr, pl, desktop + Pixel 7); the tours set speed / view / surface;
    aria-label throttle; no WebGL hides the tours. The helper ignores
    `net::ERR_ABORTED` (a request cancelled by the test's own reload – the
    favicon, now that the page is ready sooner). `@visual`: all ten orrery
    baselines regenerated and reviewed (labels, chips below the view on
    phones); the night-moon one had to be deleted first – white label text on
    the near-black sky stayed inside the tolerance, so the update kept the
    old PNG. Repeated runs stable.
  - **Review (Workflow 7):** texts read in de / en / fr / pl (French narrow
    spaces, Polish and German wording fixed: "mniej więcej w miesiąc", "Bei
    Halbmond"); en-US needs no variants (no towards / quotes). Screenshots:
    desktop de / fr / pl space, Earth, surface day / night, day / month /
    nodes tours; 360 px fr / pl full page and surface. Fixed: stale badge
    size when laying out labels (labels now after the texts), Moon label lost
    on phones, low contrast by day, morning / evening side of the day tour.
  - **Leftovers → [0036](0036-orrery-follow-ups.md):** descent hand-over and
    blurry map, sky colours / stars, camera inside the Sun, orbit label spots
    on phones, fps on a real phone.
