# 0022 – Define every angle and variable where it first appears

- **Status:** done
- **Phase:** 1
- **Depends on:** 0014
- **Estimate:** S

## Goal
Owner rule: all angles and variables have to be defined in the text when they
are first introduced, or referenced to a figure, or both. Lay readers must
never meet a symbol (or a bare angle) whose meaning they have to guess.

## Context
Owner question on the Polish sunset page: "What is sin A here?" – `A` in
`sin γ = cos φ · sin A / cos δ` was not defined anywhere. An audit of both
pages found more gaps.

| Symbol / angle | Page | Before | Now |
|---|---|---|---|
| ε | sunset | defined (axis tilt) | named "axial tilt" |
| δ | sunset | only label "Deklination δ" on the orbit figure | defined in tiltText1 (angle north/south of the celestial equator) |
| λ | sunset | "Bahnlänge ab dem Frühlingspunkt" | angle travelled since the March equinox + reference to the orbit figure |
| φ | sunset | only the slider label | defined in angleText1 + reference to the slider |
| γ | sunset | only readout row / inset title | defined in angleText1 + reference to the close-up in the sphere |
| A | sunset | **undefined** | defined in angleText1 (north point → via west → sunset point; 90° at the equinox) and related to the readout azimuth (= 360° − A) |
| h, t, dh/dt | sunset | undefined (and h also the unit "hour" in 15°/h) | defined in minutesText1, 15°/h spelled out as "15° per hour", reference to the readout row |
| 32′ | sunset | – | "32 minutes of arc" |
| Moon/Sun height in degrees | moon path | not explained | skyNote: angle above the horizon, 0° horizon, 90° overhead, 30°/60° guide lines |

## Requirements
1. Rule in CLAUDE.md ("UI, content and accessibility").
2. Fix every gap above in de, en (+ en-US), fr, pl; terms in GLOSSARY.md.

## Out of scope
Canvas/figure labels stay as they are (the text defines what they show).

## Acceptance criteria
- [x] Rule in CLAUDE.md
- [x] Every symbol and angle on both pages defined in text and/or tied to a
      figure or control, in all four languages
- [x] `npm run check` green, E2E green, full-page baselines regenerated
- [x] Wording reviewed (owner delegated the review to Claude; follow-ups in 0023)

## Notes / log
- A in the code is `azFromNorthDeg` (`src/lib/astro/sunsetGeometry.ts`):
  cos A = sin δ / cos φ. The readout shows the conventional azimuth
  `azSetDeg = 360° − A` (counted clockwise from north), so the text gives
  the relation instead of introducing a second symbol.
- Baselines: full pages change (prose). Moon path figures below the longer
  sky note only shift by a sub-pixel amount (same effect as in 0008); sunset
  figure shots are unchanged.
