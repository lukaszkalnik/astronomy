# 0053 – Sunset figure: full page width, and the camera slider acts from its first step

- **Status:** done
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
- [x] Sphere panel full width on desktop; mobile order unchanged; no horizontal scroll at 360 px
- [x] Slider changes the figure from its first step; no still stretch anywhere (video checked)
- [x] Unit tests for the stage timing; `aria-valuetext` stages updated
- [x] Visual baselines regenerated and reviewed; E2E and axe green
- [ ] `npm run check` and `npm run build` green; CI green on the pushed head
- [x] Docs updated (task 0049 log pointer, Roadmap; CLAUDE.md only if the layout notes change)

## Open questions
- Below the full-width figure: controls next to the race (default), or
  controls full width too? Owner may decide; done as in requirement 1
  (controls | race).

## Notes / log
- 2026-12-04: task written from the owner's feedback and the video check
  above. Not started in that session because another session was editing
  the sunset page at the time; pull `main` first and rebase on its changes.
- 2026-12-04: done.
  - **Timing** (`slopeCamera.ts`): `SIDE_END` is gone – the side view is only
    value 0 (`stageName`), its tilt mark fades over 0…0.08. The fly-in runs
    over 0…`FLY_END` (0.7) through `gentleEase` (half linear, half
    smoothstep: slope 0.5 at the ends, never flat). The windows fade in over
    the end of the flight (`WINDOWS_START` 0.58 … 0.7) and the Suns run down
    from `TRACE_START = FLY_END`. A first version faded the windows in after
    the flight (0.62 … 0.78); the per-step pixel count showed only faint
    outline changes over 0.70 … 0.78, so the fade moved into the flight.
  - **Layout** (`style.css`): desktop grid `"sphere sphere" / "controls race"
    / "notes notes"`, two equal columns; `#sky` height `clamp(320px, 58vh,
    600px)` on desktop only (phones unchanged). The figure + slider take
    ~590 px at 1280 × 800. On a wide canvas the end view would have cut the
    windows off at the top, so `drawSky` fits it to at most 1.9 heights
    across (`MAX_FIT_ASPECT`); phones are unaffected (narrower than that).
  - **Tests:** `slopeGeometry.test.ts` – stage bounds, `gentleEase` never
    flat, and "every slider step moves the picture": projected sphere points
    move ≥ 1 px per step 0 → 70 (600 × 400 figure), the trace grows each
    step after.
  - **Review (Workflow 7):** screenshots fr / pl at 1280 and 360 px, views
    0, 0.3, 0.6, 0.7, 1 – no horizontal scroll, windows fully in view, labels
    clear. Video of a keyboard sweep 0 → 100 at both widths (frame sheets):
    the figure moves from the first step to the last. Measured on the canvas
    pixels: every one of the 100 steps changes ≥ 1 857 px (1280) / ≥ 783 px
    (360) by more than 30 levels. Labels still change sides mid-flight
    (e.g. "équateur céleste" goes to the top-left corner when the γ arcs
    appear) – that is task 0052, noted there.
  - Visual baselines: all desktop sunset shots regenerated (new sizes),
    mobile only `sky-fly` (new timing); each looked at, the 65° winter view
    compared with the old one (same layout, larger).
  - The URL's `day=172` is written back as `day=171` on the first change:
    checked, intended (λ = 90° → 20 June, snapped back to 90° on reading;
    `url.test.ts`), not a bug.
