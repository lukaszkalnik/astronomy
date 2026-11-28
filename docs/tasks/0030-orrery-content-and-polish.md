# 0030 – 3D model: explanations, labels, accessibility and performance

- **Status:** todo
- **Phase:** 3
- **Depends on:** 0029
- **Estimate:** M

Part of the epic **3D Sun–Earth–Moon model** (shared design: task 0025).

## Goal
The 3D model becomes an explainer: short texts and figure labels tell the lay
visitor what they see and what to try; it is accessible and fast.

## Requirements
1. **Text** (all four languages, GLOSSARY terms, every term and angle defined
   where it first appears – owner rules 0022 / 0023): what the model shows,
   that sizes / distances are exaggerated in the space view and why, and
   "things to try" with buttons that set time / speed / camera, e.g.:
   one day (Earth's rotation → Sun rise and set), one month (Moon phases from
   space and from the ground), one year (axis tilt → seasons, link to the
   sunset page), nodes and the 18.6-year cycle (link to the moon path page).
2. **Labels in the 3D scene** (text drawn screen-space, never on top of each
   other or of the bodies; long fr / pl strings fit): Sun, Earth, Moon,
   Earth's axis, Earth's orbit, Moon's orbit, horizon directions; terms like
   ecliptic, terminator explained in the text and labelled in the scene.
3. **Accessibility:** canvas `aria-label` updated (throttled) with a summary
   of the current view (date, view mode; on the surface: Sun / Moon altitude
   and azimuth); all controls keyboard operable; nothing encoded by colour
   alone; WCAG AA contrast of labels; reduced motion respected everywhere.
4. **Performance:** budget recorded (JS + texture size, first render time,
   fps on Pixel 7 emulation with CPU throttling); lazy-load the texture.
5. **Site integration:** landing page card + thumbnail if 0013 is done
   (otherwise add the requirement to 0013); README lists the new explainer;
   Roadmap epic marked done.

## Acceptance criteria
- [ ] Text review in de, en (+ en-US), fr, pl (Workflow 7)
- [ ] Screenshot review: space view, Earth view, surface by day / night, at
      desktop and 360 px, fr and pl; labels never overlap
- [ ] axe check of the page without serious violations
- [ ] `@visual` baselines regenerated and reviewed
- [ ] `npm run check`, build, E2E green; README, CLAUDE.md, Roadmap updated

## Notes / log
