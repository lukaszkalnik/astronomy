# 0035 – Structure long texts: sections, legends and a glossary layout

- **Status:** todo
- **Phase:** 1
- **Depends on:** 0034
- **Estimate:** M

## Goal
The long explanatory texts – above all the four captions under the sunset
page's celestial sphere – read as walls of text on a phone (owner
screenshot, 2026-11-29, Polish at 360 px). Split them into short titled
sections, move the colour keys into legends and the many terms into a
glossary layout, so a lay reader can scan for the one thing they want to know.

## Context
- Owner rule added to CLAUDE.md ("Structure longer texts").
- Sunset page, panel "Himmelskugel" (`src/pages/sunset/page.html`,
  `src/i18n/sunset/*.ts`): `sphereCaption`, `zoomCaption`, `frameCaption`,
  `faceCaption` – about 450 words in German, more in fr/pl, as four plain
  paragraphs. They mix four kinds of content:
  1. **terms** (Himmelskugel, Horizont, Himmelsachse, Himmelsäquator,
     Tagesbahn, Winkel γ, Berührebene, Bezugssystem),
  2. **colour keys** (Türkis = Tagundnachtgleiche, Rosa = gewählter Tag),
  3. **what each control does** (zoom, "Fest im Bild", "Blick zum
     Untergangspunkt", "Drehung anhalten"),
  4. **the explanation** (why the axis stands φ above the horizon, why the
     angle looks distorted from the side, two frames describe one motion).
- Sunset prose (`tiltText*`, `angleText*`, `minutesText*`, `footer`) and the
  moon path texts (`skyNote`, `yearText`, `cycleText`, `accuracyNote`) are
  shorter but some paragraphs exceed the limit too.

## Requirements
Proposed structure (rethought; adjust while implementing, then review):

1. **Sphere panel – legend** directly under the canvas (like the race
   panel's legend): swatch + "Tagesbahn zur Tagundnachtgleiche", swatch +
   "Tagesbahn am gewählten Tag", "Kasten unten rechts: Winkel γ unverzerrt".
2. **Sphere panel – "Begriffe" (glossary)**: a `<dl>` with one or two
   sentences per term: Himmelskugel, Horizont, Himmelsachse,
   Himmelsäquator, Tagesbahn, Schnittwinkel γ, Berührebene, Bezugssystem
   (+ "DU"/φ). The terms are the ones the canvas labels show; the glossary
   names match `src/i18n/GLOSSARY.md`. On wide screens it may sit in two
   columns; at 360 px one column.
3. **Sphere panel – short titled sections**, each a question with 2–4
   sentences, next to (or directly under) the controls they explain:
   - "Erde im All – was zeigt der Zoom?" (zoom; why the axis stands φ above
     the horizon; the sphere is drawn far too small),
   - "Was steht still?" (frame Earth / Sun; dragging tilts about the rays;
     "Drehung anhalten"),
   - "Warum wirkt der Winkel verzerrt?" (tangent plane seen from the side;
     the "Blick zum Untergangspunkt" button; link to the race).
   Long sections may be collapsible (`<details>`/`<summary>`, keyboard and
   screen-reader friendly, no JS), first one open – decide after a 360 px
   screenshot review.
4. Headings keep a correct hierarchy (h1 → h2 panel → h3 section; the
   glossary title is a heading too).
5. Prose sections and the moon path texts: split paragraphs over the limit;
   the sunset footer (model limits) becomes a short titled "Genauigkeit"
   section with a list (refraction, eccentricity, observer height).
6. All four languages (de, en + en-US, fr, pl); review each in its own pass
   (Workflow 7). Existing keys that are split get new keys; removed keys are
   deleted in all catalogs.
7. Screenshots at desktop and 360 px in fr and pl; visual baselines
   regenerated and reviewed; E2E selectors updated.

## Out of scope
- New content or new physics; this task only restructures and tightens.
- The accessibility audit itself (0009) – but 0009 runs after this task, so
  it audits the new heading structure.

## Acceptance criteria
- [ ] No text block over ~60 words without a heading on either page (all languages)
- [ ] Sphere panel: legend, glossary (`<dl>`), titled sections
- [ ] Heading hierarchy correct (E2E or axe check)
- [ ] Four languages reviewed; GLOSSARY.md consistent
- [ ] Screenshots reviewed (desktop + 360 px, fr/pl); baselines regenerated
- [ ] `npm run check` green, E2E green
- [ ] Docs updated (Roadmap)

## Open questions
- Collapsible sections (`<details>`) or always open? Decide from the 360 px
  screenshots.

## Notes / log
- 2026-11-29: task written from the owner's request; 0009 (accessibility
  audit) had just started (axe spec drafted, `@axe-core/playwright` added)
  and is moved after this task so it audits the final text structure.
