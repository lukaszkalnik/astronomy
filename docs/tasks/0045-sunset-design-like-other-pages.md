# 0045 – Sunset page in the same design as the other two pages

- **Status:** done
- **Phase:** 1
- **Depends on:** 0008 (shared tokens); best after 0044 (orrery as the main page) and 0049 (new sunset figure)
- **Estimate:** M

## Goal
The sunset page (`/{lang}/sunset.html`) looks like part of the same site as
the moon path page and the 3D model: the same night-sky colours, fonts and
layout elements. Today it has its own look (ink / brass / ivory, Bodoni Moda
+ IBM Plex), so moving between pages via the header nav feels like changing
websites (owner request, 2026-12-01).

## Context
- Task 0008 gave all pages the same token **names**
  (`src/styles/tokens.css`) but deliberately kept two looks:
  - moon path and orrery: the token defaults – night blue `--bg #0b1220`,
    moon silver, sun coral `--sun #ff8a5c`, accent `#9cc7ff`; Outfit for
    titles, Inter for text (`src/pages/moon-path/style.css`,
    `src/pages/orrery/style.css`).
  - sunset: its own `:root` mapping – ink `#0c1626`, brass accent `#c9a24b`,
    ivory text, `--sun #ffd79a`; Bodoni Moda titles, IBM Plex Sans text,
    IBM Plex Mono labels (`src/pages/sunset/style.css:1-57`, 694 lines).
- The sunset canvases read their colours from the custom properties via
  `src/pages/sunset/theme.ts` (`--accent`, `--accent-dim`, `--cyan`,
  `--rose`, `--earth`, `--dusk-*` …), so most of the figures follow a token
  change without TS changes.
- Canvas text on the sunset page is drawn in IBM Plex Mono through
  `setLabelFont` / `fitLabelText` / `fitLabelLines` (`src/lib/canvas.ts:28-30`,
  used only by `src/pages/sunset/render/*.ts`); `src/pages/sunset/main.ts:38`
  redraws once the fonts are loaded.
- The "Heading Dash" `@font-face` alias exists only because Bodoni Moda draws
  the em dash as a hairline (task 0008, CLAUDE.md "Shared design").
- Sunset-only layout pieces: `.eyebrow`, `.standfirst`, `.panel` /
  `.panel-hd` / `.panel-bd`, `.chip`, `.seg`, `.legend` (see
  `src/pages/sunset/page.html`). The moon path page has its own (`.band`,
  `.lede`, `.fig`, controls grid).
- The text uses Greek symbols (φ, δ, γ): Inter has a Greek subset
  (`inter-var-greek.woff2`); Outfit has none – headings with Greek letters
  must still render in one face (check fallback).

## Requirements
1. The sunset page uses the shared token defaults for colours and fonts
   (night blue, moon silver, sun coral; Outfit titles, Inter text), like the
   moon path page; its `:root` keeps only page-only colours.
2. Shared layout elements look the same on all three pages: intro (title +
   lead text), figure frames (radius, border, background), control chips /
   segmented buttons / sliders, legends with swatches, glossary `<dl>`,
   section headings. Where two pages already solve the same thing
   differently, pick one and move the shared CSS into `src/styles/`
   (e.g. a `components.css`) instead of copying it.
3. The sunset figures (sphere, sky, horizon, orbit, insets) get colours that
   fit the new palette. The meaning of each colour stays (selected day vs.
   equinox, sunlight, Earth, dusk sky), every line and label keeps ≥ 3:1
   contrast against its background, text ≥ AA (axe in `a11y.spec.ts` stays
   at zero violations). Colours stay in CSS custom properties, none in TS.
4. Canvas label font: decide whether the sunset canvases keep a mono face
   (IBM Plex Mono) or use the same face as the other pages' figure labels;
   `fitLabelText` / `fitLabelLines` must still keep every label inside its
   space in all four languages.
5. Fonts no longer used by any page (Bodoni Moda, possibly IBM Plex Sans /
   Mono) are removed with their licences, and the "Heading Dash" alias with
   them; CLAUDE.md ("Shared design", tokens comment in `tokens.css`) and
   task 0008's description of two looks are updated. If the privacy policy
   (0017) lists fonts by then, it is updated too.
6. Behaviour, texts and figure geometry do not change – only the look.

## Out of scope
- New content or restructured texts on the sunset page.
- Changing the moon path or orrery look (except moving shared CSS into
  `src/styles/` without visible change there – proved by their unchanged
  visual baselines).
- Light theme.

## Acceptance criteria
- [x] Sunset page uses the shared colours and fonts; only page-only
      colours in its `:root`
- [x] Shared components styled from one place in `src/styles/`; moon path
      and orrery baselines unchanged
- [x] All sunset figures readable in the new palette, colour meanings kept;
      axe zero violations
- [x] Unused fonts, licences and the "Heading Dash" alias removed
- [x] Sunset `@visual` baselines regenerated and every PNG looked at
- [x] Screenshots reviewed (Workflow 7): sunset at desktop and 360 px in fr
      and pl, each season and polar day / night, Earth and Sun frame;
      side-by-side with the moon path page and the orrery
- [x] Rotation animation checked on a video (Workflow 7)
- [x] `npm run check`, `npm run build`, E2E green
- [x] Docs updated (CLAUDE.md "Shared design", `tokens.css` comment,
      Roadmap)

## Open questions
- Should the sunset page keep a small accent of its own (e.g. a warm dusk
  colour for its figures) or be fully identical? Proposed: identical tokens,
  dusk colours only inside the figures.
- Mono face for canvas labels: keep IBM Plex Mono (one font file per
  weight) or switch to Inter with tabular numbers? Decide after screenshots
  of both.

## Notes / log
- Planned 2026-12-01 on owner request ("match the sunset design to the
  other two pages").
- Done 2026-12-04. Decisions:
  - **Open question 1 (own accent?):** identical page tokens; the page's
    `:root` keeps only figure colours. The figure marks (sky axis, fall-line
    arrow, angle γ, west point, the Earth's place on its orbit) were brass
    (`--accent`); they are now `--figure-mark` `#ffd27a`, the gold of the
    Earth's axis in the 3D model, so the page accent blue (links, active
    chips) never appears in a figure and cannot be mistaken for the
    equinox path (cyan). Helper lines: `--figure-mark-dim` `#8a7442`
    (≈ 4:1 on `--bg`).
  - Suns in the figures: `--figure-sun` `#ffd9a0` (the 3D model's
    `--scene-sun`), not the coral `--sun` token – with coral discs the
    cyan / rose rims that tell the two racing suns apart disappeared (seen
    on the video). Selected day `--rose` brightened to `#e0809f`.
  - **Open question 2 (canvas font):** Inter, like the moon path's SVG
    labels and the orrery's HTML labels; helpers renamed
    `setLabelFont` / `fitLabelText` / `fitLabelLines` (`src/lib/canvas.ts`).
    Sizes raised a little for the narrower face (sky labels 9.5 → 10 px,
    caption 11, compass 12, race 12 / 11, orbit 11.5); 11 px sky labels
    crowded the phone view more, 10 px keeps the old layout closest.
  - Shared components moved to `src/styles/components.css` (from the moon
    path and the orrery, unchanged there – their baselines did not change):
    `* {min-width}`, body line height, `h1`/`h2`/`p`, `.eyebrow`, `.lede`,
    `.list`, `.band`, `.wrap`, `.card`, `.chip` (the orrery's pill), range
    slider (`accent-color`), `.leg` legend, `.terms` glossary. The sunset
    page uses them: header in `band`/`wrap` with eyebrow + lede, panels are
    `card panel` (header / body parts, radius 14), readout in Inter with
    tabular numbers, panel headings Outfit 19 px instead of mono caps.
    A pressed sunset chip also gets a tinted fill (the shared rule marks it
    only with the border, which is weak for the season / place chips).
  - Path labels (`placePathLabel`) got side-shifted candidates after the
    centred ones: with the taller Inter label no centred spot was clear on
    a steep path, and "RÓWNIK NIEBIESKI" landed on its own line.
  - CI found the race's "✓ 3,39 min" shifted by a few pixels (617 px
    differed in `mobile/…/horizon-4s.png`): Inter has no ✓, so its width
    came from a fallback font that differs between the container and the
    runner. The check mark is now drawn as a path (`render/horizon.ts`).
  - Removed: Bodoni Moda, IBM Plex Sans, IBM Plex Mono (woff2, css,
    licences) and the "Heading Dash" alias. The privacy policy names no
    fonts, so it needed no change.
- Review (Workflow 7): before / after screenshots of the sunset page at
  1280 and 360 px in de, fr, pl – summer, winter, equinox, midnight sun,
  polar night, side / fly-in / observer view; moon path and orrery
  side by side. Videos (360 px pl: fly-in sweep, orbit keys, race) – race
  smooth; the label side jumps during the fly-in are task 0052. All 24
  regenerated sunset baselines looked at. Texts unchanged (no catalog edit).
- Leftovers → task 0052 (requirement 3, todo, Phase 1 row 16f): crowded
  label spots on the phone (two path labels stacked in the observer view,
  new here; γ labels on the window's horizon line, polar note touching a
  label, slope label on the axis – pre-existing).
