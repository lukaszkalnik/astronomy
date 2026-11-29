# 0009 – Accessibility audit and fixes

- **Status:** done (2026-11-29) – except the real screen-reader spot check, which needs the owner (VoiceOver/NVDA are not available in the cloud container)
- **Phase:** 1
- **Depends on:** 0007, 0035
- **Estimate:** M

## Goal
Both pages meet WCAG 2.2 AA where reasonably possible for interactive figures.

## Requirements
1. Add `@axe-core/playwright` checks to the E2E suite; zero serious/critical
   violations.
2. Keyboard: all controls reachable in logical order; draggable figures
   (orbit, sky globe, year chart click) have a keyboard alternative (arrow keys
   or an equivalent slider).
3. Figures: `aria-label` reflects the current state (e.g. "Mond 34° hoch im
   Südosten, Vollmond"), or a visually hidden live text summary
   (`aria-live="polite"`, throttled).
4. Contrast AA for all text including chart labels; check muted greys.
5. `lang="de"` and heading hierarchy correct; links have descriptive text.
6. Works at 200 % zoom without loss of content.
7. **Touch targets (from 0008/0023):** the sunset chips (season, place,
   play/again, zoom buttons "Erde im All" / "Dein Himmel" from task 0031, "Link zu dieser Ansicht kopieren" from task 0010) are ~25 px tall – make them ≥ 44 px without losing the page's
   look; check all other controls too.
8. **Security re-check (from 0016):** CSP `<meta>` present on every page with
   no violations; Playwright request log shows only same-origin requests;
   `aria-live` summaries are set via `textContent` (no HTML strings).

9. **Layout leftover from 0035:** on desktop the sunset sphere panel (with
   its legend, glossary and three sections) is much taller than the controls
   panel beside it, leaving a gap before the race. Check it together with
   the 200 % zoom check; options: explanations in a full-width row under
   `.stage`, or the glossary in two columns. Also check that the new heading
   structure (sunset: h1 → h2 panels / "Die Rechnung dahinter" /
   "Wie genau ist das?" → h3; moon path: h1 → h2) passes axe `heading-order`.

## Acceptance criteria
- [x] axe checks green in CI
- [x] Every control ≥ 44 px touch target (sunset chips)
- [x] CSP and same-origin request check re-run on every page (E2E)
- [x] Manual keyboard-only walkthrough documented in Notes
- [ ] Screen reader spot check (VoiceOver or NVDA) documented in Notes –
      substitute done (Chromium accessibility tree, see Notes); the real
      check with VoiceOver or NVDA is left to the owner

## Notes / log
- 2026-11-29: started, then paused for task 0035 (owner request), so the
  audit checks the final text structure.
- Dependency added: `@axe-core/playwright` 4.14.0 (dev only; MPL-2.0; no
  install scripts in the lockfile; pulls `axe-core` 4.14.1; `npm audit`
  clean). Chosen over 4.14.1, which was only five days old.
- First axe run (desktop; draft spec not committed because it fails):
  `AxeBuilder.withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa",
  "best-practice"])` on `{de,en,fr,pl}/` and `/sunset.html` (reduced motion,
  after `document.fonts.ready`), `404.html`, and the root page with
  JavaScript disabled (`<noscript>` language list).
  - Moon path (4 languages) and 404: no violations.
  - Sunset (4 languages): **critical `label`** – the latitude slider `#lat`
    has no label (its text is a `<span>` in `.ctl-lbl`; use a `<label for>`).
  - Root page without JS: test timed out (`frame.evaluate`) – check the
    `<noscript>` page and the test, not yet analysed.
- Found while reading the code: `404.html` has no CSP `<meta>` (Req. 8);
  the sunset `#horizon` canvas has neither `role="img"` nor `aria-label`;
  `#orbit` has an `aria-label` but no role (keyboard alternative: make it a
  `role="slider"` with arrow keys, or rely on the season chips); the sky
  canvas drag has no keyboard alternative yet. Moon path year/cycle clicks
  have equivalent controls (day-of-year slider, date input).
- 2026-11-29: resumed after 0035 and finished.
  - **axe** (`tests/e2e/a11y.spec.ts`, WCAG 2.0–2.2 A/AA + best practice):
    moon path and sunset in de/en/fr/pl, 404, and the root language list.
    The root page cannot be checked with JavaScript disabled (axe is a
    script; the old draft timed out in `frame.evaluate`): the test serves it
    with the redirect script removed and `<noscript>` unwrapped, which is
    what a visitor without JS sees. Zero violations on desktop and Pixel 7.
  - **Labels:** sunset `#lat` got a `<label for>` (the critical finding) and
    `aria-labelledby` on the label text, so the name does not change while
    sliding; the same for moon path `#time` / `#lat` (their names contained
    the value). All sliders have `aria-valuetext` ("51,0° N", "16:05",
    "29. November 2026" for the day of year).
  - **Keyboard alternatives (Req. 2):** the sunset orbit canvas is a
    `role="slider"` (Arrow keys ±5° ≈ 5 days, PageUp/Down ±30° snapped to
    whole months, Home = March equinox; `eclLonAfterKey` in
    `orbitGeometry.ts`), with `aria-valuenow` and a `aria-valuetext` like
    "20. Juni, Bahnlänge λ = 90°, Deklination δ = 23,4°". The sky canvas is
    focusable; arrow keys turn it like a drag (`skyKeyDragPx` in `state.ts`,
    Shift = 4× step; in the Sun frame up/down tilts), without scrolling the
    page. The hint, `skyAria` and `orbitAria` mention the arrow keys.
    Moon path year/cycle clicks already had equivalents (day-of-year slider,
    date input). `build/hardcodedStrings.test.ts` allows `KeyboardEvent.key`
    names.
  - **State in figure labels (Req. 3):** `aria-label` updated on each
    render, no `aria-live` (it would chatter while sliding): sunset sky
    (+ "Gezeigt: Breite φ = …, Deklination δ = …"), sunset horizon canvas
    (now `role="img"`, durations or "kein Sonnenuntergang"), moon path sky
    (+ date/time, Moon and Sun altitude), moon phase icon (`role="img"`,
    "Mondphase: Abnehmender Mond, 67 %"). Set via `setAttribute` only.
    New `fmt.dayMonth()` (full month name, Polish genitive "21 czerwca") for
    screen-reader text.
  - **Contrast (Req. 4):** HTML text is covered by axe. Canvas/SVG text
    computed by hand (WCAG ratio): sunset canvas labels on `--surface` /
    `--bg` 4.8–14:1 (rose lowest, 4.8); "NACHT" on the night side of the
    Earth ≈ 4.7:1 (passes); moon path axis labels #9aa6bf on #101724 7.3:1.
    **Fixed:** moon path altitude labels (30°/60°, white 60 %) and the
    "Mond 37°" label had no halo and fell to ~2:1 on the light day sky:
    they now use the dark `LABEL_HALO` of the hour labels.
  - **Headings / links (Req. 5):** `lang` per page, heading order passes
    axe `heading-order` (sunset h1 → h2 → h3, moon path h1 → h2); link
    texts are descriptive.
  - **Zoom / reflow (Req. 6):** 200 % of 1280 px (= 640 px) and 320 px
    (WCAG 1.4.10) checked in fr and pl: only `fr/` overflowed at 320 px (the
    readout `dd` values are `nowrap`; now they wrap below 400 px). E2E
    reflow test at 320 px for both pages in fr and pl.
  - **Touch targets (Req. 7):** sunset chips are 44 px tall (inline-flex,
    centred label, a bit more padding) and the sunset range inputs 44 px
    (the track stays a 1 px line). Considered invisible hit areas instead,
    but with 6 px gaps they would overlap the neighbouring chips. E2E test:
    every control in `main` ≥ 44 × 44 px at 360 px (pl, both pages).
  - **Security re-check (Req. 8):** `404.html` got the CSP `<meta>`. E2E
    (`site.spec.ts`): every generated page (both pages × 4 languages, 404,
    root) has the CSP meta, no violations and only same-origin requests;
    replaces the former de-only check.
  - **Layout (Req. 9):** the sphere explanations (glossary + three sections)
    moved out of the sphere panel into their own panel `.sphere-notes` with
    an h2 ("Die Himmelskugel erklärt", new key `sphereNotesHeading`). Order
    everywhere (owner feedback: on the phone the season/place controls were
    several screens away from the figures): sphere → controls → horizon
    race → explanations. On desktop the race and the explanations (glossary
    left, sections right) run full width under the sphere | controls row
    (grid areas in `style.css`; DOM order = visual order). The two panels
    are about the same height, so the gap is gone.
  - **Keyboard walkthrough (Tab order, focus ring visible at every stop):**
    moon path: skip to nav links (site name, Mondbahn, Sonnenuntergang) →
    date (day/month/year fields) → place → time → day of year → ‹ Vollmond,
    Vollmond ›, −1 Tag, +1 Tag, Tage abspielen, Jetzt → latitude → copy
    link → footer GitHub link. Sunset: nav → sky figure (arrows turn) → Erde
    im All, zoom slider, Dein Himmel → pause rotation → frame Erde/Sonne →
    face the sunset point → orbit slider (arrows) → four season chips →
    latitude → five place chips → copy link → play, again → footer link.
    Order follows the visual order; nothing is unreachable.
  - **Screen-reader substitute:** reviewed Playwright `ariaSnapshot()` of
    both pages (roles, names, pressed states, slider values, figure labels).
    Found and fixed the moon path slider names that contained the value.
    A real VoiceOver/NVDA pass is still open for the owner.
  - Visual baselines regenerated and reviewed: sunset full pages (layout,
    44 px chips), horizon and mobile orbit (sub-pixel shift only, same
    picture), moon path sky/page (label halos). Cycle/year baselines
    differed only by encoder noise and were kept.
  - Leftover: moon path below-horizon Moon label vs. hour label → task 0011
    Req. 6.
