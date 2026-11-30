# 0040 – 3D model: wider view on the ground, Moon phase visible, level horizon

- **Status:** todo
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
- [ ] 1–6 done, owner's decisions recorded here
- [ ] `npm run check`, build, E2E green; baselines regenerated and reviewed
- [ ] Docs updated (CLAUDE.md orrery notes, Roadmap)

## Open questions
- Projection: stereographic vs. cylindrical panorama?
- Default size of Sun and Moon on the ground (true vs. enlarged with blend)?

## Notes / log
