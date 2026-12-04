# 0053 – Sunset figure: full page width, and the camera slider acts from its first step

- **Status:** todo
- **Phase:** 1
- **Depends on:** 0049
- **Estimate:** M

## Goal
The "one slope, two paths" figure on the sunset page uses the whole page
width on desktop, and every step of its camera slider visibly changes the
picture – today the first part of the slider seems broken.

## Context
Owner feedback, 2026-12-04: "Sunset figure should be full page width. Also,
dragging the slider in the beginning doesn't do anything. Check on video."

Checked on a video (Playwright `recordVideo`, 1200 × 900, de, slider
dragged from 0 to 100 in ~5 s, cut into a frame sheet with ffmpeg):

- **Slider start:** the input works (value 0 → 17 → 33 … 100), but for the
  first ~4 frames (value 0 … ~17) the picture does not change at all. Cause
  in `src/pages/sunset/slopeCamera.ts`: the side view holds still up to
  `SIDE_END = 0.15`, and the fly-in `smoothstep(SIDE_END, FLY_END, view)`
  starts with almost zero slope, so the camera barely moves until ~0.25.
  A second near-still stretch sits at the end of the fly-in (~0.55 … 0.7):
  smoothstep eases out, the camera has almost arrived and the windows only
  fade in from `FLY_END = 0.7`.
- **Width:** `.stage` in `src/pages/sunset/style.css` is a two-column grid
  (`minmax(0, 1.55fr) minmax(0, 1fr)`, areas `"sphere controls"`), so the
  figure takes ~60 % of the 1180 px wrap on desktop. Canvas height
  `#sky { height: clamp(320px, 48vh, 520px) }`.

## Requirements
1. **Full width:** on desktop (> 860 px) the sphere panel (figure, camera
   slider, caption, legend) spans the full width of `.wrap`; the controls
   (season, latitude, readout) and the horizon race sit below it (default:
   side by side, controls | race), then the explanations. Mobile order
   unchanged (sphere → controls → race → notes). Canvas height re-chosen for
   the wider figure (no letterboxed empty sides, figure fits the viewport
   with its slider at 1280 × 800).
2. **No dead zone on the slider:** each slider step (1 of 100) changes the
   figure visibly over the whole range – no still side-view stretch at the
   start (side view only at value 0, tilt mark fading over the first steps),
   no near-still stretch before the windows. Camera progress roughly linear
   in the slider value (ease only at the very ends, if at all).
   `stageName` / `aria-valuetext` follow the new stage bounds.
3. Unit tests (`slopeCamera.test.ts`): the pose (or `stageWeights().fly`)
   changes by a minimum amount per slider step across the whole fly-in,
   including steps 0 → 1 and 1 → 2; existing tests adapted to the new bounds.
4. Labels still placed without overlaps at the new width
   (`src/lib/labelLayout.ts`); the side-view tilt mark readable.
5. Visual baselines regenerated and reviewed; E2E (`sunset*.spec.ts`,
   `url-state.spec.ts` with `&view=`) green.
6. Workflow 7: screenshots at 1280 px and 360 px (fr, pl), and a **video**
   of the slider sweep at both widths showing the figure moving from the
   first step on.

## Out of scope
- The site-wide redesign of the page (task 0045).
- Labels jumping sides mid-flight (task 0052) – unless the new timing fixes
  it on the way; then note it there.

## Acceptance criteria
- [ ] Sphere panel full width on desktop; mobile order unchanged; no horizontal scroll at 360 px
- [ ] Slider changes the figure from its first step; no still stretch anywhere (video checked)
- [ ] Unit tests for the stage timing; `aria-valuetext` stages updated
- [ ] Visual baselines regenerated and reviewed; E2E and axe green
- [ ] `npm run check` and `npm run build` green; CI green on the pushed head
- [ ] Docs updated (task 0049 log pointer, Roadmap; CLAUDE.md only if the layout notes change)

## Open questions
- Below the full-width figure: controls next to the race (default), or
  controls full width too? Owner may decide; default as in requirement 1.

## Notes / log
- 2026-12-04: task written from the owner's feedback and the video check
  above. Not started in that session because another session was editing
  the sunset page at the time; pull `main` first and rebase on its changes.
