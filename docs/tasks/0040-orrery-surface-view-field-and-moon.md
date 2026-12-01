# 0040 – 3D model: wider view on the ground, Moon phase visible, level horizon

- **Status:** done (2026-12-01)
- **Phase:** 4 (follow-up of 0039)
- **Depends on:** 0039
- **Estimate:** L

## Goal
Standing on the Earth, the visitor can see a wide part of the horizon (east
and west together), a high winter full moon together with the horizon, the
Moon's phase in the sky, and a level horizon.

## Context
Owner reports (2026-11-30, 13" laptop, screenshot in pl at dusk):
1. "Why is the Moon so small in the surface view? Seems smaller than the
   Sun." The Moon is drawn at its true size (≈ 0.5°, like the Sun); at the
   70° view that is ~5 px. The Sun has a glow (`SUN_GLOW_*` in
   `render/sky.ts`) and the Moon is drawn with additive blending, so only its
   lit part shows – it reads smaller than the Sun.
2. "You cannot see the phase of the Moon in the Earth's view": at true size
   the phase is a few pixels. Only the "enlarge" switch
   (`SKY_ENLARGE_FACTOR` = 5) or zooming in to ~2° shows it.
3. "Cannot zoom out to see east + west, let alone NE + NW." The widest view
   is `SURFACE_FOV_MAX_DEG` = 70° vertical (`view.ts`), a rectilinear
   (perspective) projection: horizontally ~110° on a 2:1 figure. A
   perspective view can never show 180°.
4. "Cannot see the winter full moon at culmination and the horizon": in
   Cologne it culminates ~60–65° high; with 70° vertical and the look
   clamped this is at the edge.
5. "The horizon seems skewed and I have no way to right it": the screenshot
   shows a curved, tilted horizon – the pose of the *descent*
   (`pose.horizonDipDeg` lowers the horizon as a small circle, and the
   camera's screen-up is blended / swung during the descent, `pose.ts`),
   left over when the visitor is not fully landed (a small zoom-out lifted
   off before 0039's detent). On the ground (descent 1) the horizon is a
   straight, level line only while looking at the horizon; looking up, the
   horizon of a perspective view still curves.

## Requirements
1. A wide-angle projection on the ground: from the current perspective view
   at narrow fields of view to a projection that can show ≥ 180° across
   (e.g. stereographic, which keeps circles round and is the planetarium
   standard), blended by field of view. Probably: render the surface scene
   into a cube render target and draw it through a full-screen shader; labels
   and `projectDirection` (pose.ts) use the same mapping (pure, unit-tested).
   Measure fps (task 0038 numbers) – the cube costs 6 renders.
2. The widest view on the ground shows at least east to west through south on
   a 13" laptop figure and a 360 px phone (portrait: decide with the owner).
3. A level horizon: on the ground the camera never rolls; on the way down
   the roll goes to zero before the sky shows; a "level the view" key or the
   landing always ends level. Decide whether the look may tilt at all.
4. The Moon's phase is visible on the ground at the default view: e.g.
   Sun and Moon enlarged by default at wide fields of view, blending to true
   size as the visitor zooms in (like the space view's scale blend, with the
   badge saying so), or an inset of the phase next to the Moon. Owner decides.
5. The Moon is never drawn smaller-looking than the Sun at the same size
   (its dark side faintly visible against the sky, or a ring).
6. E2E + visual baselines for the wide view; video analysis (CLAUDE.md).

## Out of scope
Atmospheric refraction (0011).

## Acceptance criteria
- [x] 1–6 done, owner's decisions recorded here
- [x] `npm run check`, build, E2E green; baselines regenerated and reviewed
- [x] Docs updated (CLAUDE.md orrery notes, Roadmap)

## Owner decisions (2026-11-30)
- **Projection:** stereographic, blended from perspective by field of view.
- **Sun and Moon:** enlarged in wide views, blending to true size as the
  visitor zooms in; the badge names the factor; the switch keeps them large.
- **Tilt:** the view never rolls on the ground.
- **Upright phone:** the widest view also shows east–south–west across.

## Notes / log
- **Projection** (`projection.ts`, pure): r(θ) = (1 + p) sin θ / (cos θ + p),
  p = 0 perspective … 1 stereographic; r ≈ θ at the centre for every p.
  On the ground p = `stereoForFov` (0 up to 30° across, 1 from 100°). Not a
  cube map: every sky material's vertex shader projects itself
  (`render/sky.ts`, appended after three.js's `project_vertex`), so there
  are no 6 extra renders; the meshes are fine enough (≤ 15° cells) that
  straight edges follow the curved images. The Sun's glow is a quad facing
  the observer (a sprite would skip the projection). Labels use the same
  formula (`projectDirection`, `discRadiusPx`).
- **`fov` now means across the figure** (look state, URL, 2…200°), so one
  limit works for a wide laptop and an upright phone. The widest view
  (200°) shows E, S and W on the horizon on a 1100 × 640 figure and on a
  344 × 400 one, looking 0–60° up (unit test). Landing opens at the widest.
- **Descent:** perspective until the space scene is hidden (`FADE_END`),
  at most 100° across and 70° high (an upright phone otherwise stretched the
  enlarged Moon into an oval); then the view opens to the look's field and
  turns stereographic in the first third of that stretch (a half blend is
  not shape-true: discs drawn as ovals – seen on stills, fixed). The roll
  goes to zero between `SWING_END` and `FADE_START` (`levelUp`), so the
  horizon is level whenever the sky shows, also when stopping part-way.
  Decided not to snap a part-landed view to the ground: with the roll gone
  it is level, and snapping would fight a slow wheel take-off.
- **Sun and Moon size** (`skyBodyScale`): ≥ 28 px across at the view's
  centre, at most ×30, the same factor for both (the Moon's mean radius is
  the reference), true size within 5 %. The badge shows the factor (one
  decimal below 2). The switch is now "Always enlarge the Sun and Moon"
  (≥ ×5): in the wide view it changes nothing, so the label says what it is
  for; explained in the "not to scale" list.
- **Moon's dark side:** `emissive` `--sky-moon-dark` (like earthshine),
  added to the sky; visible at night, in twilight and faintly by day.
- **Labels:** degree labels of one circle at least 140 px apart, nearest
  the view's direction first (a wide view showed 8 per circle).
- **Texts** (de, en, fr, pl, reviewed): `viewHintWide` (fisheye, why the
  horizon looks curved), `scaleGround`, `scaleCloser` (no longer "on the
  ground all sizes are true"), `enlargeSky` renamed.
- **Owner request during the task (2026-12-01):** the space view's "not to
  scale" badge says the factors are measured against the Sun–Earth distance
  (`scaleNotTrue`), and the "not to scale" text explains it with an example
  (`scaleEnlarged`). Space-view baselines regenerated.
- **Performance** (container: SwiftShader, Pixel 7 emulation, 4× CPU
  throttling, time running, night at Cologne): main (0039) 33–34 fps on
  the ground; this task 31 fps at 110°, 26 fps at 200° (first 28 / 22.5).
  JS is < 5 % of the time; the rest is SwiftShader's fill of the full-screen
  dome and ground (≈ 5–10 ms each). Helped: vertices well outside the view
  culled in the shader (no huge off-screen triangles from the far side of
  the dome), dome cells 15° instead of 7.5°, Sun / glow / Moon wholly below
  the horizon not drawn. Real phone: task 0038 (wide view added there).
- **Videos** (laptop + upright phone): preset flight down, landing, zoom
  in to 2° and back, drag, look up to the zenith (an all-sky disc), part
  take-off and take-off – no roll once the sky shows, no popping triangles,
  discs round. The grid labels on the 60° circle repeat around the
  zenith view; acceptable for now – tracked in task
  [0043](0043-orrery-zenith-degree-labels.md).
- **Found at the end:** `npm audit` reports a critical advisory in the dev
  dependency `cross-spawn` (also on main), so CI stops at its audit step and
  skipped everything else for this commit – task
  [0042](0042-npm-audit-cross-spawn.md), first on the Roadmap.
- E2E: the wide view (E, S, W and the Moon labelled; badge), the enlarge
  switch tested after zooming in; the time test "one day per second" was
  flaky under load on main too (1 of 24): it now steps the clock until the
  date turns. Visual: `scene-surface-wide.png` new; the other surface links
  widened (`fov` across).
