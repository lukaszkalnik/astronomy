# 0010 – Shareable state via URL parameters

- **Status:** done
- **Phase:** 1
- **Depends on:** 0004
- **Estimate:** S

## Goal
A user can share a link that opens the page in exactly the state they see
(e.g. "Vollmond am 15.12.2026 in Köln").

## Requirements
1. Mondbahn: `?d=2026-12-15T21:00&lat=50.94&lon=6.96` (or `place=koeln`).
   Sonnenuntergang: `?lat=51&day=172`.
2. State → URL via `history.replaceState` (debounced, no history spam);
   URL → state on load; invalid params are ignored, never crash.
3. Priority: URL params > `localStorage` > defaults.
4. Parsing/serialising is a pure, unit-tested module (`src/lib/urlState.ts`).
5. Optional "Link kopieren" button using the Clipboard API with fallback.
6. **Security (from 0016):** every parameter is parsed from `string | null`
   with validation: finite numbers, ranges (`lat` −90…90, `lon` −180…180,
   `day` 1…366, date within a sane window), `place` only from an allow-list of
   known slugs. Values reach the DOM only via `textContent`/`setAttribute`.
   Unknown parameters are ignored.

## Acceptance criteria
- [x] Round-trip unit tests (state → URL → state)
- [x] E2E: open a URL with params, readouts match
- [x] Unit + E2E test with malicious values (e.g.
      `?place=<img src=x onerror=alert(1)>&lat=1e999&lon=NaN`): defaults used,
      nothing injected, no dialog, no console error
- [x] `npm run check`, `npm run build`, E2E (incl. `@visual`) green
- [x] Texts and screenshots reviewed (de/en/fr/pl, 1280 and 360 px)

## Notes / log
- 2026-11-29: done.
  - Pure modules: `src/lib/urlState.ts` (strict parsers: plain decimals only –
    no exponent, NaN, Infinity, whitespace; whole numbers; slug allow-list;
    date `YYYY-MM-DD[THH:MM][Z|±HH:MM]`, years 1900…2100, impossible dates
    rejected) and `src/lib/urlSync.ts` (`replaceSearch`, a throttled writer:
    at most one `replaceState` per 400 ms, also while "Tage abspielen" runs;
    `copyText`). Page codecs `src/pages/{moon-path,sunset}/url.ts`, DOM
    wiring `src/pages/shared/shareLink.ts`.
  - Decisions:
    - `d` is written in **UTC** (`2026-12-15T20:00Z`), so a shared link shows
      the same moment in every timezone. Without a zone (`…T21:00`, the
      task's example) it is read as device local time. Note: a literal `+`
      offset must be URL-encoded (`%2B01:00`), as `+` decodes to a space.
    - Place slugs are English (`cologne`, `gliwice`, `north-cape`, `rome`,
      `cairo`, `quito`, `sydney`), not `koeln` (code-in-English rule). A
      preset is written as `place=…`, anything else as `lat`/`lon`
      (2 decimals). `lat`/`lon` override `place`, each field on its own.
    - Opening a page does not touch the URL; only user changes do. "Jetzt"
      removes `d` (the page then opens at "now"). "Copy link" always pins the
      moment and also writes the link into the address bar (so the fallback
      message "the link is in the address bar" is true).
    - A location from the URL is **not** written to `localStorage` until
      the user changes it (opening a shared link keeps one's own place).
    - Sunset: `lat` is limited to the slider range 0…72 (values outside are
      ignored, like other invalid values). `day` ↔ λ uses the orbit label's
      approximation (equinox = day 80); days within 1.5 days of an equinox
      or solstice give exactly 0/90/180/270°, so `day=172` (21 June) and
      `day=355` (21 December) light up the season chip. λ from dragging the
      orbit is rounded to its day (< 1°).
    - "Copy link" (`common.shareLink`, `linkCopied`, `linkCopyFailed`): a
      button with a `role="status"` line below it; no Clipboard API or a
      refusal → message pointing to the address bar.
  - E2E `tests/e2e/url-state.spec.ts`: URL → readouts (both pages), malicious
    values (defaults, no `<img>`, no dialog, no console error), address bar
    follows changes without new history entries, reload restores, clipboard
    and fallback. Regenerated full-page baselines (moon path desktop + mobile,
    sunset mobile) – only the new button row moved the content; reviewed.
  - Review: all strings in de/en/fr/pl read; screenshots of both controls
    panels at 1280 and 360 px in all languages, with the "copied" and the
    fallback message (fr, pl longest): no overlap or cut-off text.
  - Leftovers: the sunset share button is a chip (~25 px) → added to 0009's
    touch-target requirement. Privacy policy wording for links → added to
    0017's context. 0012 (free location) must give a typed-in place a URL
    form (`lat`/`lon` already work).

