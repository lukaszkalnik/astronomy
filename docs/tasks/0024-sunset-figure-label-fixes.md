# 0024 – Sunset figure label fixes (leftovers from 0023)

- **Status:** todo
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
- [ ] No overlapping or truncated label in the sky figure and its close-up:
      Claude's screenshot review in de/en/fr/pl, desktop + 360 px, at the four
      season chips and at φ = 0°, 51°, 70°
- [ ] Visual baselines regenerated and reviewed
- [ ] `npm run check` and E2E green

## Notes / log
