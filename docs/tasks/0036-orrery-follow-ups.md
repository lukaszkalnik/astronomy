# 0036 – 3D model: follow-ups after the epic

- **Status:** todo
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
- [ ] Each requirement done or decided (with the reason) in the notes
- [ ] Screenshot review (Workflow 7); `@visual` baselines regenerated if the
      scene changes
- [ ] `npm run check`, build, E2E green; Roadmap updated

## Notes / log
