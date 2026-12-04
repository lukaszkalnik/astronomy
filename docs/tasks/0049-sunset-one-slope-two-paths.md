# 0049 – Sunset: "one slope, two paths" – show why the crossing angle differs

- **Status:** done
- **Phase:** 1
- **Depends on:** 0032–0035 (current sky figure and texts, which this replaces)
- **Estimate:** L

## Goal
A visitor *sees*, without reading formulas, why the Sun crosses the horizon
more steeply at the equinox than in summer: every daily path lies in a plane
with the **same** tilt (90° − φ), but the Sun crosses the horizon at a
**different point** of its circle – straight down the plane's fall line at
the equinox (due west), at a slant in summer (north-west), like a road that
winds down a slope. The page gets shorter and stops duplicating the 3D start
page (owner request, 2026-12-03).

## Context
Owner feedback on the sunset page (2026-12-03):
- the zoom out to the whole Earth (task 0031) duplicates the 3D start page;
- it is still not clear *why* the two angles differ;
- the maths sections are too long – nobody reads them to the end;
- wish: show the two angles by turning the sphere, perhaps from inside it, so
  that the apparent paths are visibly the *projection* of the Sun's daily
  circle onto what the observer sees.

Brainstorm in the session (five ideas: camera move outside → inside, fall-line
arrows, sight-line tracing onto a "window", stereographic all-sky chart,
long-exposure trails). The owner chose the recommendation: **idea 1 as the
main figure, with idea 2's arrows at the crossing point and idea 3's sight
line + trace as the last stage of the camera move**; idea 4 (stereographic
all-sky chart, angles true because the projection is conformal) is the
fallback if the 3D move is too heavy on a phone.

Physics (same model as today, `sunsetGeometry()`):
sin γ = cos φ · sin A / cos δ, A = sunset azimuth; the planes of all daily
circles are parallel and tilted by 90° − φ against the horizon about the
east–west line. At the equinox the crossing tangent is the plane's fall line
(γ = 90° − φ, the maximum); with δ ≠ 0 the crossing point moves north or
south and the tangent turns within the plane, away from the fall line.

Current code that goes or changes:
- Sky figure `#sky` (`src/pages/sunset/page.html:36-92`), renderers
  `src/pages/sunset/render/sky*.ts`, `earthLabels.ts`, pure geometry
  `zoomGeometry.ts` (Earth zoom, 0031), `frameGeometry.ts` (Earth/Sun frame,
  0033/0034), `faceGeometry.ts` ("look at the sunset point", 0032),
  inset `render/skyInset.ts` – with their tests and catalog keys
  (`sunset.zoom*`, `frame*`, `spin*`, `face*`, `sphereNotes*`, …).
- Explanations panel `.sphere-notes` (`page.html:202-248`) and the prose
  sections "Where the tilt comes from / The crossing angle / From angle to
  minutes" (`page.html:252-346`) with two formulas.
- State / URL: `src/pages/sunset/state.ts`, `url.ts` (`?lat=&day=`).
- Kept: orbit control (season), latitude control + place presets, readout,
  the horizon "race of the two suns" (`render/horizon.ts`), accuracy note.
- The sky figure today is hand-rolled Canvas 2D (`render/skyGeometry.ts`).
  three.js may be used if it helps (owner, 2026-12-03 – no page rule against
  it; it is already in the bundle as its own chunk, see `vite.config.ts`).

## Requirements
1. **Remove** the Earth zoom (0031), the Earth/Sun frame switch (0033/0034),
   the rotation pause and the "face the sunset point" button (0032), with
   their code, tests, catalog keys and URL/state fields. Where the page talked
   about the Earth in space, one sentence links the 3D start page (`/{lang}/`).
2. **New main figure "one slope, two paths"** (Canvas 2D or three.js – see
   Open questions; replaces `#sky`):
   the celestial sphere with horizon, celestial equator, the equinox daily
   circle and the selected day's circle (colours as today: equinox vs.
   selected), the observer at the centre.
3. **One camera control** (slider + drag on the figure + arrow keys,
   `role="slider"` with `aria-valuetext`) moves the camera continuously in
   stages:
   1. *Side view*: outside the sphere, looking along the east–west line –
      the daily circles appear as parallel straight lines with the **same**
      tilt; the tilt 90° − φ is marked once.
   2. *Fly in*: the camera moves to the observer at the centre (perspective
      projection from inside, lines behind the camera clipped).
   3. *Observer view*: looking west, sight lines from the eye through the Sun
      to a flat "window" (picture plane) at each sunset azimuth; while the Sun
      moves along its circle, the sight line leaves a **trace** on the window –
      the path as seen in the horizon view. Both windows show γ as an angle arc
      with its value.
   Text labels per stage are short (≤ one line) and placed with
   `src/lib/labelLayout.ts`; no overlaps at 360 px.
4. **Fall-line arrows** at each crossing point (visible in all stages): the
   Sun's direction of motion split into "down the slope" (loses height) and
   "along the horizon" (only sideways); at the equinox the sideways part is
   zero. The plane of the daily circles is shown as a faint disc with its fall
   line.
5. The figure follows the season and latitude controls live; polar day and
   polar night (all three `sunsetGeometry()` states) show a clear message
   instead of a crossing, no stale arrows.
6. **Texts:** the figure gets one caption of ≤ 3 short sentences ("Same slope,
   different crossing point …") and a legend (swatches). The explanations
   panel and the three prose sections shrink to: what you see in each camera
   stage (a short list) and why that changes the minutes (one paragraph).
   Both formulas move into one closed `<details>` "For the curious" section.
   Glossary `<dl>` only for terms still used. All four languages (de, en +
   en-US, fr, pl), GLOSSARY.md terms ("fall line" added in all languages).
7. **Pure geometry is unit-tested** (new module(s), e.g. `slopeGeometry.ts`):
   camera pose per stage value, sight-line / window projection (trace angle on
   the window equals γ from `sunsetGeometry()` within 0.1°), fall-line
   decomposition (sideways part 0 at δ = 0, matches sin γ), side view (both
   circles project to lines of slope 90° − φ).
8. URL: the camera stage gets a parameter (e.g. `&view=<0…1>`, written only
   once the visitor moves it), round-trip test + E2E check
   (`tests/e2e/url-state.spec.ts`); `prefers-reduced-motion` respected (no
   automatic camera flight or trace animation).
9. E2E smoke (`tests/e2e/sunset*.spec.ts`), axe (`a11y.spec.ts`) and visual
   baselines updated; Workflow 7 review: screenshots of each stage at desktop
   and 360 px (fr, pl), equinox / solstice / polar day, and a **video
   analysis** of the camera move and the trace.
10. Performance: the figure stays smooth on a phone (throttle redraws to
    changes; no continuous animation while idle). If the 3D move is not
    smooth enough (owner phone check, see 0038), fall back to idea 4: a flat
    stereographic all-sky chart with true angles – decide in the log.

## Out of scope
- The site-wide redesign of the page (colours, fonts, components): task 0045,
  done after this task so it restyles the final figures.
- Changes to the astronomy core beyond helpers the figure needs (exported via
  `src/lib/astro/index.ts`, unit-tested).

## Acceptance criteria
- [x] Earth zoom, frame switch, pause and "face" button removed (code, tests, keys, URL)
- [x] New figure with side view → fly-in → observer view on one control (slider, drag, keys)
- [x] Side view shows both daily circles with the same tilt 90° − φ
- [x] Observer view: sight line + trace on a window at each sunset azimuth; γ arcs match `sunsetGeometry()`
- [x] Fall-line arrows at both crossing points; sideways part zero at the equinox
- [x] Polar day / night handled in every stage
- [x] Texts cut to caption + short list + one paragraph; formulas in a closed `<details>`; all four languages; GLOSSARY.md updated
- [x] Unit tests for the new geometry; URL parameter round trip + E2E
- [x] E2E, axe and visual baselines green; screenshots and video reviewed (Workflow 7)
- [x] `npm run check` and `npm run build` green; CI green on the pushed head
- [x] Docs updated (README, CLAUDE.md layout/URL notes, Roadmap)

## Open questions (answered in the log)
- Canvas 2D (extends `render/skyGeometry.ts`) or three.js for the fly-in?
  The owner leaves it to the implementer (2026-12-03): pick three.js if it
  pays off (perspective camera inside the sphere, clipping, depth, smooth
  camera flight), weighing the extra ~135 kB gzip download on this page and
  the WebGL-2 fallback message; record the decision and reason here.
- Does the horizon "race" stay as its own panel, or does the observer stage's
  window replace it? Default: keep it, below the figure.

## Notes / log
- 2026-12-03: task written from the owner's feedback and the brainstorm in
  the session; owner chose ideas 1 + 2 + 3, idea 4 as fallback. Ranked before
  0045 so the redesign restyles the final figures, not the ones removed here.
- 2026-12-03: owner: three.js may be used if it brings an advantage; the
  "orrery page only" rule in CLAUDE.md is lifted (decided per task).
- 2026-12-04: **Canvas 2D, not three.js.** The figure is lines, discs,
  arrows and two flat windows; a small own camera (`slopeGeometry.ts`:
  `Pose`, `project`, near-plane cut in `frontRuns`) does perspective from
  inside the sphere. 1/distance runs linearly from 0, so the side view is
  exactly orthographic (the daily circles are exact straight lines) and the
  fly-in grows the perspective smoothly. No extra ~140 kB gzip download, no
  WebGL-2 fallback, deterministic visual baselines.
- Camera path: side view from the east looking west (North on the right);
  mid-flight the camera swings up and round (`SWING_YAW_DEG`,
  `SWING_PITCH_DEG`) so the planes of the daily circles show as discs with
  their fall line; at the end it stands 0.5 behind and 0.3 above the
  observer, looking between the two crossings (`lookAzDeg`), field of view
  widened when the crossings are far apart (`spreadDeg`).
- Stages on one control 0…1 (`stageWeights`): side ≤ 0.15, fly-in to 0.7,
  windows fade in to 0.78, then the Suns run down their last 32° of hour
  angle to the crossing and the sight line leaves its trace (slider-driven,
  so there is no animation at all in this figure: nothing to pause, nothing
  runs while idle, `prefers-reduced-motion` is respected by design). The
  rotation pause button therefore went away without a WCAG 2.2.2 problem.
- Windows: gnomonic projection on a plane 0.75 sphere radii in front of the
  observer facing each sunset azimuth; at its centre it keeps angles, so the
  trace meets the window's horizon at exactly γ (unit test within 0.1°, E2E
  reads `data-window-gamma-deg` against the readout).
- Fall-line split: tPath = downShare · fall line + sideways (E–W) part;
  downShare · cos φ = sin γ (unit test); sideways part is 0 at δ = 0.
- Control: native range `#view` (keys, `aria-valuetext` with the stage
  name) plus horizontal drag on the canvas (`viewAfterDrag`); the canvas is
  `role="img"` and no longer focusable (the slider is its keyboard
  alternative). URL `&view=0…1`, written only once set.
- Texts: caption (3 sentences), legend with arrow / window keys (shape, not
  colour alone), glossary (fall line, window added; tangent plane, frame of
  reference removed), "the three views" list, one "why longer" paragraph
  with a link to the 3D start page, all formulas (δ, γ, dh/dt) with their
  symbol definitions in a closed `<details>` "For the curious". The Earth
  side-view SVG (tropics, ε) went with the prose; the 3D start page shows
  the seasons. GLOSSARY.md: fall line, window, line of sight.
- Horizon race: kept as its own panel below (default of the open question).
- Review (Workflow 7): screenshots of all stages at 1200 px (de) and 360 px
  (pl, fr), equinox / summer / winter at 65° / midnight sun at 70°, full
  pages de 1280 and fr 360 (no horizontal scroll), every regenerated
  baseline; video of the slider sweep at 1200 px (de) and 360 px (pl),
  cut into frame sheets. Fixed: windows overlapping each other (narrower),
  traces hidden behind the paths (more parallax, paths faded at the end),
  side-view slope label on the equator path (spots below the horizon).
  Leftover: labels jump sides mid-flight → task 0052 (Phase 1, low, after
  0045). Phone smoothness and the fallback decision (idea 4) → owner check
  added to task 0038 (requirement 3).
  Leftover (owner, 2026-12-04): figure too narrow and a still stretch at
  the start of the camera slider → task 0053 (Phase 1, first, before 0045);
  done 2026-12-04 (new stage bounds in `slopeCamera.ts`, see 0053's log).
