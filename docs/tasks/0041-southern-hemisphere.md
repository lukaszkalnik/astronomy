# 0041 – Southern hemisphere: moon path page and a check of every page

- **Status:** todo
- **Phase:** 2 (better astronomy)
- **Depends on:** –
- **Estimate:** M

## Goal
Every page is correct for an observer south of the equator: the moon path
page draws the Moon's path as it is seen there, and every figure, text and
icon that assumes the northern hemisphere is found and fixed.

## Context
Owner request (2026-11-30): "correctly display moon path in southern
hemisphere (and check southern hemisphere everywhere else as well)".
Known northern assumptions to check (not yet verified):
- Moon path page (`src/pages/moon-path/`): the sky figure looks south (the
  Sun and Moon culminate in the north south of the tropics); left/right
  (east/west) and the direction of motion; the Moon's phase icon is mirrored
  for `lat < 0` (`src/pages/shared/phaseIcon.ts`) – is the mirroring right
  everywhere it is used (sky figure, readout)?; captions such as "the Moon
  stands high in winter"; the year and 18.6-year figures (seasons swap).
- Sunset page: the latitude slider covers 0…72° north only (`?lat=0…72`);
  texts about seasons / solstice names.
- Orrery: the landing look (`landingLook` in `sky.ts`, towards the Sun or
  Moon), the default look south (`DEFAULT_LOOK`), compass / readout texts,
  the phase icon in the readout (task 0039).
- Place presets in `src/pages/shared/location.ts`: is there any southern
  place to test with (e.g. Sydney, Cape Town, Buenos Aires)?

## Requirements
1. Write down for each page what changes south of the equator (and in the
   tropics, where the Sun / Moon culminate on either side), with reference
   values (JPL Horizons) for a southern place.
2. Moon path page: the sky figure faces the side where Sun and Moon
   culminate (north in the south), with east / west on the correct sides;
   texts and phase icon match what an observer there sees.
3. Sunset page: decide with the owner whether southern latitudes are added
   (the geometry is symmetric with the seasons swapped).
4. Orrery: check the surface view, landing look and readout at a southern
   place (screenshots + video, CLAUDE.md).
5. At least one southern place preset (all four languages).
6. Unit tests (southern reference values) and E2E for a southern place on each page.

## Acceptance criteria
- [ ] Findings per page recorded here
- [ ] 2–6 done; `npm run check`, build, E2E green; baselines reviewed
- [ ] Docs updated (README, CLAUDE.md domain notes, Roadmap)

## Notes / log
