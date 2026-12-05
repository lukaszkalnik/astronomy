# 0054 – Sunset figure: last label polish (γ on phones, path label nudges)

- **Status:** todo
- **Phase:** 1
- **Depends on:** 0052
- **Estimate:** S

## Goal
The last small label blemishes of the "one slope, two paths" figure that
task 0052 left are gone.

## Context
Found in task 0052's review (2026-12-05, screenshots and slider sweeps with
the label spots logged per step, `#sky[data-label-spots]`):
- at 360 px in the observer view (`?lat=51&day=172&view=1`, de) the label
  "γ = 32,1°" sits left of its arc across the right window's edge and the
  faint upper part of the selected path – readable, but on two lines;
- late in the fly-in (view ≈ 0.53–0.68, 1280 px) the celestial equator's
  label nudges 10 px up and down between its two "above" offsets
  (`-8` / `-18` in `placePathLabel`) a few times;
- observer view at 65° in winter on the Pixel 7 (visual baseline
  `mobile/…/sky-observer-winter-65.png`): "GEWÄHLTER TAG" and "HORIZONT"
  stack 4 px apart at the lower left – different colours, but tight;
- the selected day's label still moves once from the top of its path down
  to the crossing as the windows come in (view ≈ 0.42) – a deliberate
  move, but it could fade instead of jumping.

## Requirements
1. The γ labels sit next to their arcs, clear of the window edges and the
   paths, at 360 px in all four languages.
2. Stacked labels have clear air (≥ 8 px) or sit apart.
3. Path labels do not nudge back and forth during the sweep (log the spots
   per step as in 0052).
4. Optional: a label that has to change sides fades out and in.
5. From task 0055 (fresh placement after every non-camera change, new
   baselines): observer view in winter at 65° on desktop
   (`desktop/…/sky-observer-winter-65.png`) – "GEWÄHLTER TAG" sits a few px
   above the compass letter "S"; midnight sun at 70° on phones
   (`mobile/…/sky-midnight-sun.png`) – "HORIZONT" lies on the horizon line.
   Both readable; keep compass letters and the horizon line clear.
6. From task 0055: moving the latitude slider or the Earth now places the
   labels afresh every step (only camera moves keep spots, so still states
   are reproducible). Check in a latitude sweep video whether labels jump;
   if so, keep spots during a drag and place them afresh once it ends.

## Out of scope
New labels; the kept-spot mechanism itself (0052).

## Acceptance criteria
- [ ] Screenshots at 360 px and desktop show the γ labels clear
- [ ] Sweep log / video without back-and-forth nudges
- [ ] `npm run check` green; visual baselines regenerated and reviewed

## Notes / log
- 2026-12-05: created from task 0052's review.
