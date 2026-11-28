# 0014 – Localization: English, French, Polish

- **Status:** done
- **Phase:** 1
- **Depends on:** 0002, 0003 (best done before 0013 content is finalised)
- **Estimate:** L

## Goal
All user-visible texts are available in German (source), English, French and
Polish, with locale-correct formatting of dates, times and numbers.

## Context
All copy is German and hard-coded: in HTML (headings, explanations, tips,
labels, aria-labels, legends, notes) and in JS (phase names such as
"Zunehmende Sichel", compass labels `N/NO/O/SO/S/SW/W/NW`, month abbreviations
`Jan…Dez` / `Jan.…Dez.`, "Mond", "Vollmond", place names like "Köln",
`toLocaleDateString("de-DE")`).
Sunset page (since 0003): HTML copy plus canvas/readout strings in TS –
`HIMMELSACHSE`, `WINKELLUPE γ · WAHRE GESTALT`, compass `N/O/S/W`,
"Bildbreite ≈ 6° am Horizont · Sonnenscheibe 0,533°", "Deklination δ",
units "min", "°/h", "° (ab N)", play button "Pause"/"Abspielen", the
polar-night / midnight-sun warnings and the factor captions (`update.ts`,
`controls.ts`, `render/*.ts`). Number formatting already goes through
`src/lib/format.ts` (locale fixed to de-DE).

## Requirements
1. **No i18n library**; a small typed solution in `src/i18n/`:
   - `de.ts` is the source catalog; `en.ts`, `fr.ts`, `pl.ts` are typed as
     `Messages = typeof de` (or a `satisfies` check) so a missing or extra key is
     a **compile error**
   - `t(key, params?)` with named interpolation (`{deg}`) and plural support via
     `Intl.PluralRules` (Polish needs `one/few/many/other`)
   - catalogs split per page/namespace (`common`, `landing`, `moonPath`,
     `sunset`) so each page only loads what it needs
2. **URL scheme:** path prefix per language – `/de/…`, `/en/…`, `/fr/…`, `/pl/…`.
   Static HTML is generated per locale at build time (small Vite plugin or build
   script that fills `data-i18n` placeholders from the catalogs), so content is
   indexable and works before JS runs. JS-rendered strings (figures, readouts)
   use `t()` with the page's locale from `<html lang>`.
3. **Language selection:**
   - root `/` picks the best match from `navigator.languages`; **fallback is
     English** (`en`); redirect is client-side with a plain `<noscript>` list
     of language links
   - `<html lang>`, `hreflang` alternate links (`x-default` → `en`) and
     `og:locale` per page
   - a visible language menu is **not** part of this task → 0015
4. **Formatting – depends on the user's locale:** all dates, times, weekdays,
   months and numbers via `Intl`. The formatting locale is the most specific
   entry of `navigator.languages` matching the page language (e.g. `en-US` →
   "December 15, 2026, 9:00 PM", `en-GB` → "15 December 2026, 21:00",
   `fr-CA`, `de-AT` …); if none matches, the page language's default
   (`de-DE`, `en-GB`, `fr-FR`, `pl-PL`). **Spelling** follows the same rule:
   `en.ts` is written in British English; an optional partial `en-US.ts`
   override catalog holds the few US variants (colour → color, centre →
   center …) and is applied when the formatting locale is `en-US`. Remove hand-written month arrays
   in favour of `Intl.DateTimeFormat` (the sunset orbit label already uses
   `formatDayMonthShort`; Intl writes "Sept." in de-DE). `formatDecimal`
   currently disables digit grouping to match the legacy page – decide per
   locale (grouping is normal for "1.234,56 min"; values > 999 only occur
   near polar day). Degrees: `34°` everywhere; French puts a
   narrow no-break space before `:` `?` `!`.
5. **Domain strings:**
   - site name: en **"Everyday Astronomy Page"** (canonical); localized
     variants de "Astronomie im Alltag", fr "L'astronomie au quotidien",
     pl "Astronomia na co dzień" (proposal, owner may veto)
   - compass points (N, NE, E, SE, S, SW, W, NW):
     de N/NO/O/SO/S/SW/W/NW, en N/NE/E/SE/S/SW/W/NW,
     fr N/NE/E/SE/S/SO/O/NO, **pl Pn/PnW/W/PdW/Pd/PdZ/Z/PnZ**
     (Pn = północ, W = wschód, Pd = południe, Z = zachód)
   - Moon phase names, place names (Köln → Cologne / Cologne / Kolonia,
     Nordkap → North Cape / Cap Nord / Przylądek Północny, Rom → Rome / Rome /
     Rzym, Kairo → Cairo / Le Caire / Kair …)
6. **Layout robustness:** French and Polish strings are often 20–30 % longer –
   buttons, chips, legends and SVG/canvas labels must not overflow at 360 px.
   Canvas/SVG text measures or truncates instead of assuming German length.
7. **Translation quality:** translations are written **and reviewed by Claude**
   (no external review). Review pass per language, separate from drafting:
   natural phrasing for lay people (not literal), consistent terminology,
   established astronomy terms (e.g. "lunar standstill / nodal cycle" –
   "lunistice / cycle draconitique" – "cykl węzłowy / lunistycjum",
   "ecliptic" – "écliptique" – "ekliptyka"), correct grammar/diacritics,
   French typography. Keep a short glossary in `src/i18n/GLOSSARY.md` and
   record the review in this file's Notes.
8. **Tests:**
   - unit: catalogs complete and no empty strings; `t()` interpolation and
     Polish plurals (1, 2, 5, 22, 25); formatting helpers per locale
   - E2E: each page in each locale loads without console errors, no
     untranslated key leaks (`/\b[a-z]+\.[a-zA-Z.]+\b/` key pattern not visible),
     no horizontal scroll at 360 px; browser language detection (incl. fallback
     to English) works

## Out of scope
Right-to-left languages; translating code comments or docs (those are English).

## Acceptance criteria
- [x] No user-visible hard-coded string left in HTML/TS (ESLint rule or test
      that flags string literals in render code, with allowlist for symbols)
- [x] All four languages complete; en/fr/pl review pass done and noted
- [x] Locale-specific URLs and `hreflang` working; unknown browser language → English
- [x] en-US vs en-GB browser shows the respective date format and spelling
- [x] CLAUDE.md documents how to add a string and a new language

## Open questions
- None (decided: name "Everyday Astronomy Page", locale-dependent formatting and
  spelling, English fallback, Polish compass Pn/W/Pd/Z, review by Claude).

## Notes / log

**Implementation (2026-11-28)**
- No i18n library. `src/i18n/`: catalogs per namespace (`common`, `moonPath`,
  `sunset`; `landing` comes with 0013), each with `de.ts` (source), `en.ts`,
  `fr.ts`, `pl.ts` typed `satisfies CatalogOf<typeof de>`, optional partial
  `en-US.ts`, and lazy loaders in `index.ts` (one chunk per language). `t()` in
  `translate.ts` (`{name}` placeholders, plurals via `Intl.PluralRules`; no
  current message needs a plural, the mechanism is unit-tested with Polish
  1/2/5/22/25). Messages may contain only `<strong>`/`<em>` (`rich.ts`).
- **Static HTML per locale:** Vite plugin `build/i18nPages.ts` fills the
  templates `src/pages/*/page.html` (`data-i18n` / `data-i18n-ATTR` markers,
  `{{var}}`, `<!-- each-lang -->` blocks) and writes `/{lang}/index.html`,
  `/{lang}/sunset.html`, the root `/index.html` (client-side redirect via
  `navigator.languages`, `<noscript>` language list) and a four-language
  `/404.html`. Generated files are gitignored. `<html lang>`, `og:locale`,
  `og:locale:alternate`, canonical and `hreflang` (x-default → en) per page.
  URLs: moon path stays the language's `index.html` until 0013 moves it.
- **Formatting:** `src/lib/format.ts` is now `createFormatter(locale)`; the
  locale is the browser's regional variant of the page language
  (`formatLocale` in `locales.ts`), default de-DE/en-GB/fr-FR/pl-PL. 12-hour
  locales get numeric hours ("9:05 PM"), 24-hour ones keep "03:05". Month
  arrays replaced by `Intl` (`month: "short" | "narrow"`); percent via Intl
  ("100 %" with a no-break space in de/fr). `decimal()` now uses the locale's
  digit grouping (decision for req. 4: "1.234,56"; pl groups from five digits).
- **US spelling:** `en-US.ts` overrides (disk, center, toward, northwest,
  around, “double quotes”). The build writes British English; on en-US the
  runtime swaps the marked elements (`applyMessages` in `dom.ts`).
- **Layout:** canvas labels use `fitMonoText()` (shrink, then "…");
  checked all eight pages at 360 px and 1280 px (Playwright screenshots):
  no overflow. In Polish the sky inset title and the horizon scale note are
  shortened with "…" at 360 px – acceptable, the figure stays readable.
- **No hard-coded strings:** `build/hardcodedStrings.test.ts` parses
  `src/pages/**/*.ts` with the TypeScript API and flags prose literals (and
  any literal equal to a catalog message); templates may only contain
  markers, symbols and `translate="no"` content (formulas). Error messages
  and technical tokens are allowed.
- German output unchanged: all 32 `@visual` baselines pass without update.
- Vite warned that the config's imports are unsupported by the future native
  config loader; files imported by `vite.config.ts` now use `.ts` extensions
  (`allowImportingTsExtensions`).
- Site name decided as proposed (en "Everyday Astronomy Page", de "Astronomie
  im Alltag", fr "L’astronomie au quotidien", pl "Astronomia na co dzień").

**Translation review (Claude, separate pass after drafting)**
- en: checked lay readability and British spelling; US overrides limited to
  real differences. Moon-phase names use the standard terms (waxing crescent,
  first quarter, waxing gibbous …); "lunar standstill" for Mondwende.
- fr: *vous* form; « » and U+202F before `: ; ? !` (unit-tested); terms
  écliptique, course diurne, axe du monde, lunistice, gibbeuse. Changed
  "choisi" → "choix" for the selected row (it labels the choice, not a noun).
- pl: informal imperative; compass Pn/W/Pd/Z; terms górowanie, lunistycjum,
  oś świata, sfera niebieska, równonoc/przesilenie; decimal genitive "18,6
  roku". Fixed two awkward phrasings ("z wysoka nisko" → "od wysokiego do
  niskiego położenia"; heading "robi się płaska" → "się spłaszcza", since
  the path gets *flatter*, not flat).
- Glossary: `src/i18n/GLOSSARY.md`.

**Leftovers / for later tasks**
- 0013: the landing page becomes `/{lang}/index.html`; moving the moon path to
  `/{lang}/moon-path/` means changing `LOCALIZED_PAGES` in
  `build/i18nPages.ts` and the links in the templates. Add a `landing`
  namespace.
- 0015: the remembered language must be read in
  `src/pages/language-select/main.ts` before `pickLanguage`.
- The `<input type="date">` shows the browser's own date format (not ours).
