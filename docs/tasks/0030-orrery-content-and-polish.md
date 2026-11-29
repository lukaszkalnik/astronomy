# 0030 – 3D model: explanations, labels, accessibility and performance

- **Status:** todo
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
- [ ] Text review in de, en (+ en-US), fr, pl (Workflow 7)
- [ ] Screenshot review: space view, Earth view, surface by day / night, at
      desktop and 360 px, fr and pl; labels never overlap
- [ ] axe check of the page without serious violations
- [ ] `@visual` baselines regenerated and reviewed
- [ ] `npm run check`, build, E2E green; README, CLAUDE.md, Roadmap updated

## Notes / log
