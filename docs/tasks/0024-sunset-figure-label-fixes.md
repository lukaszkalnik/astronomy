# 0024 – Sunset figure label fixes (leftovers from 0023)

- **Status:** done
- **Phase:** 1
- **Depends on:** 0023
- **Estimate:** S

## Goal
All labels in the sunset page's figures are fully readable in every language,
at desktop and 360 px, and in every state (seasons, latitudes 0–72°).

## Context
Found in the screenshot review of task 0023 (see its "Notes / log"); all
existed before or are edge cases, so they were left for this task.

## Requirements
1. **γ close-up** (`src/pages/sunset/render/skyInset.ts`): the two angle
   values (equinox and selected day, e.g. "39,0°" and "32,1°") are drawn on
   top of each other. Place them so they never overlap (e.g. at different
   radii or stacked), for all latitudes and seasons.
2. **Close-up title** cut off on narrow screens: Polish
   "LUPA KĄTA γ · PRAWDZIWY KSZTAŁT" ends in "PRAWDZIWY KS…" at 360 px. Make
   the full title fit (two lines, shorter wording or a wider box) in all four
   languages.
3. **Celestial equator label** touches the compass letter "O"/"E" at high
   latitudes (e.g. φ = 70°, midnight sun). Keep path labels clear of the
   compass letters and of each other.

## Acceptance criteria
- [x] No overlapping or truncated label in the sky figure and its close-up:
      Claude's screenshot review in de/en/fr/pl, desktop + 360 px, at the four
      season chips and at φ = 0°, 51°, 70°
- [x] Visual baselines regenerated and reviewed
- [x] `npm run check` and E2E green

## Notes / log
- 2026-11-28 – Done.
  - New pure helper `src/lib/labelLayout.ts` (text boxes, polyline sampling,
    cost of a label spot, best candidate) with unit tests, and
    `fitMonoLines()` in `src/lib/canvas.ts` (one line if it fits down to the
    minimum size, else two lines split at " · ").
  - Sky figure (`render/skyLabels.ts`): the axis, horizon and path labels each
    try candidate spots in order of preference (default = the old spot) and
    take the first one clear of the compass letters, the close-up box, the
    caption, the other labels (with a word space between them) and the paths;
    the horizon outline is a soft obstacle. At φ = 0° the axis label moves
    to the south end of the axis; at φ = 70° the equator label sits above
    the path inside the disc instead of on the "E"/"O" letter.
  - γ close-up (`render/skyInset.ts`): the title wraps to two lines when it
    does not fit (pl at 360 px, de at 360 px), the box grows to match; rays
    end at the box edge / below the title (before, the 90° ray at φ = 0°
    stuck out of the box and crossed the title – found in the review); the
    two values are placed clear of each other, the rays and arcs.
  - Camera and path helpers moved to `render/skyGeometry.ts` (sky.ts < 300 lines).
  - Review: screenshots of the sky figure in de/en/fr/pl, 1280 px and 360 px,
    φ = 0°/51°/70° × the four season chips (96 images), before and after; no
    overlapping or cut-off label left. Redraw costs no frames (60 fps kept).
    Regenerated baselines (sky default + midnight sun, desktop and mobile;
    mobile full page) reviewed.
  - Not a leftover: the moving Sun dots can pass under a label during the
    animation; they move, so the labels are not placed around them.
