# 0017 – Privacy policy and imprint

- **Status:** done (privacy policy + fonts; the imprint moved to task 0048, parked)
- **Phase:** 0
- **Depends on:** 0001
- **Estimate:** M

## Goal
The public site has a German imprint and privacy policy, reachable from every
page. The privacy policy matches what the site actually does. To keep it short
and true, the fonts are self-hosted in the same change, so the site makes no
third-party requests.

## Context
- The site is live at https://lukaszkalnik.github.io/astronomy/ and
  is run by a person in Germany. Owner decision (2026-11-27): add both pages.
- **Imprint:** § 5 DDG (Digitale-Dienste-Gesetz, successor of § 5 TMG). If
  the content counts as journalistic-editorial, § 18 Abs. 2 MStV also applies.
  Popular-science explainers plausibly do, so name a responsible person.
- **Privacy policy:** GDPR Art. 13. The site sets no cookies and has no
  tracking, but:
  - the host (GitHub Pages, GitHub Inc., USA) processes visitor IP addresses in
    server logs → controller info, legal basis Art. 6 (1) (f), third-country
    transfer (check GitHub/Microsoft certification under the EU-US Data
    Privacy Framework at implementation time and cite it). The owner keeps no
    logs. These are GitHub's: the GitHub Pages docs ("Data collection") state
    that visitor IP addresses are logged for security purposes, and the
    site operator cannot switch that off. The policy should say exactly this:
    we collect nothing, the host does;
  - The moon path page and the orrery (task 0029) store the chosen location in
    `localStorage` (`site.location`, one entry for the whole site; renamed from
    `moonPath.location` in 0029). It stays on
    the device and is never transmitted. Under § 25 (2) Nr. 2 TDDDG it is
    strictly necessary for a function the user explicitly asks for, so no
    consent is needed. Say so in the policy;
  - Google Fonts are loaded today (see 0016), which transmits IPs to Google.
    **Owner decision: self-host.** Done here (req. 4), so the policy never has
    to describe Google Fonts.
  - Shareable links (task 0010): the address bar and a copied link carry the
    shown date/time and place (`?d=…&place=…` / `lat`, `lon`; sunset: `lat`,
    `day`; orrery: `d`, the camera and, on the way down to the ground, the place). Nothing is sent by the page; the visitor decides whether to share
    the link (and the host then sees the query string in its logs like any
    URL). A location opened from a link is not stored in `localStorage`
    until the visitor changes it. Say so in the policy;
  - later: geolocation (0012) must be added to the policy in that task.
- This is not legal advice. The texts follow common German templates. Have them
  checked, or generate them with a reputable generator, if in doubt.

## Requirements
1. **Pages** `imprint.html` and `privacy.html` (English file names per the
   code rule; German titles "Impressum" / "Datenschutzerklärung"). Static,
   self-contained like the legacy pages until migration, simple readable
   styling, added to `build.rollupOptions.input` in `vite.config.ts`. Relative
   links so they work under `/astronomy/` and on classic publishing.
   `<meta name="robots" content="noindex">` is optional (decide).
2. **Imprint** content: full name, postal address that can receive legal service (no
   P.O. box), e-mail address, plus "Verantwortlich für den Inhalt nach § 18
   Abs. 2 MStV" with name and address. **The owner supplies the personal data.**
   Never invent or guess it. If it is missing, the task stays blocked; do not publish
   placeholders.
3. **Privacy policy** content: controller (as imprint); hosting by GitHub Pages
   (data, purpose, legal basis, storage period as far as GitHub states it,
   third-country transfer, link to GitHub's privacy statement); no cookies, no
   tracking, no analytics; local storage of the chosen location (what, why,
   § 25 TDDDG, how to delete: browser site data); self-hosted fonts (no
   transfer); data-subject rights (Art. 15–21) and the right to lodge a complaint
   with a supervisory authority (name the one for the owner's federal state);
   date of last change.
3a. **Spam protection of the contact e-mail** (owner request, 2026-12-01),
   as far as possible without breaking accessibility or the CSP: the
   address must not appear as plain text or a plain `mailto:` in the
   generated HTML. Options to weigh (decide and log): assemble the address
   in TS from parts on page load and insert it with `textContent` / a
   `mailto:` `href` (script from `'self'`, CSP-safe; scrapers that do not
   run JS do not see it); a "show e-mail" button that reveals it on click;
   HTML entity / reversed-text tricks (weak). Without JS a readable
   fallback ("… at gmail dot com") stays. The address is stored in one code
   constant, not in the catalogs. Screen readers and keyboard users must
   still get a working link (axe clean). E2E: the built HTML does not
   contain the address in clear; after load the link works.
4. **Self-host fonts** on `index.html` and `sunset.html`: `woff2`
   files for exactly the families/weights in use (Outfit 500/600, Inter
   400/500/600; Bodoni Moda 400/500/700 with `opsz`, IBM Plex Mono 400/500,
   IBM Plex Sans 300/400/500/600), latin + latin-ext subsets (Polish
   characters for 0014). They are served from the site (e.g. `public/fonts/`) with
   `@font-face` + `font-display: swap`. Remove all `fonts.googleapis.com` /
   `fonts.gstatic.com` references. Check the font licences (SIL OFL) and commit
   the licence files. Visual output must not change (screenshot comparison
   before/after at 1200 px and 360 px; tiny anti-aliasing differences acceptable).
5. **Links:** a small footer on every page (both explainers + the two legal
   pages) with "Impressum · Datenschutz", and a link back to the start page.
   Touch targets ≥ 44 px, visible focus.
6. **Rules:** CLAUDE.md – replace "fonts via Google Fonts … are acceptable"
   with "fonts are self-hosted; no third-party requests". Add: "every new page
   links imprint and privacy policy in its footer; any new processing of
   personal data (e.g. geolocation, new storage) updates `privacy.html` in the
   same change."
7. **Hand-off:** 0008 (fonts already self-hosted; move them into shared
   structure), 0013 (landing page footer links + new URLs), 0014 (translate
   the legal pages; German stays the binding version. Note this on the
   translations), 0012 (geolocation section in the privacy policy), 0016
   (Google Fonts finding resolved here).

## Out of scope
- Cookie banner (no cookies, no consent-requiring storage).
- Translations of the legal texts (0014).
- Legal review by a lawyer (owner's call).

## Acceptance criteria
- [x] Owner's data received and filled in (no placeholders published) – controller name + e-mail; imprint → 0048
- [x] `privacy.html` exists (`/{lang}/privacy.html`), is in the build, and renders at 320/360 px without horizontal scroll (`imprint.html` → 0048)
- [x] Every explainer page and the privacy page link it in the footer; relative link, works under any base path
- [x] No request to any third-party host when loading any page (Playwright request log, `site.spec.ts`, now incl. the privacy pages)
- [x] Explainer pages look unchanged after font self-hosting (screenshots)
- [x] Font licence files committed
- [x] CLAUDE.md rules updated; hand-off items added to 0008, 0012, 0013, 0016 (0014 is done – the translations were made here)
- [x] `npm run check` and `npm run build` green; CI green
- [x] Docs updated (README, CLAUDE.md, Roadmap)

## Open questions
- **Imprint – on hold, to be discussed with the owner.** Owner prefers no
  imprint (does not want to publish a home address). To clarify: is the site
  "geschäftsmäßig" under § 5 DDG, and are there alternatives (e.g. a paid
  imprint/c-o address service)? Until decided, implement **only the privacy
  policy** and leave req. 2 and the imprint link out.
- **Controller contact in the privacy policy:** Art. 13 (1) (a) GDPR requires
  "identity and contact details". Clarify whether name + e-mail is enough or
  a postal address is expected. Same concern as the imprint.
- **Owner data for the imprint (if it stays):** full name, postal address, e-mail. Consider a
  separate e-mail alias for the site. Imprint data is public and gets scraped.
- ~~Federal state~~ → **Nordrhein-Westfalen** (owner, 2026-11-27): supervisory
  authority is the Landesbeauftragte für Datenschutz und Informationsfreiheit
  NRW (LDI NRW).
- ~~`noindex` on the legal pages?~~ → **yes** (owner, 2026-11-27).
- ~~Contact e-mail~~ → **everyday.astronomy.website@gmail.com** (owner,
  2026-12-01; a separate address for the site, as recommended).
- **Still needed from the owner:** the controller's name for the privacy
  policy (Art. 13 (1) (a) GDPR, "identity"). Ask at the start of the
  privacy-policy session; until then no placeholder is published.

## Notes / log
- 2026-12-02 – **Privacy policy done.** Owner: controller "Lukasz Kalnik",
  e-mail only (no postal address).
  - Facts checked 2026-12-02: GitHub Pages docs ("Data collection": visitor
    IP addresses are logged and stored for security purposes; no storage
    period given); GitHub General Privacy Statement (effective 2026-04-27:
    GitHub, Inc. certified under the EU-U.S. DPF; controllers GitHub, Inc. /
    GitHub B.V.); LDI NRW imprint (Kavalleriestr. 2-4, 40213 Düsseldorf).
    The DPF list itself is JS-only and could not be checked automatically.
  - Page: `/{lang}/privacy.html` from `src/pages/privacy/page.html`, a new
    `privacy` namespace (de binding, en/fr/pl translations – this replaces
    the hand-off to 0014, which is done), `noindex`, language links between
    the four versions, sections with `dl` glossaries (CLAUDE.md "Structure
    longer texts"). Not an explainer: `LOCALIZED_PAGES` in
    `build/i18nPages.ts` appends it after the registry; no nav entry; the
    footer link gets `aria-current="page"` on it.
  - Extra sections beyond req. 3: e-mail contact (Gmail / Google) and
    external links (the GitHub source link). Written in the first person
    ("ich"), since the controller is one person.
  - Req. 3a (spam protection), decision: the address lives only in
    `src/content/contact.ts`, as parts; `src/pages/privacy/main.ts` joins
    them in the browser and inserts a `mailto:` link via DOM (CSP-safe,
    axe clean, keyboard reachable, `<wbr>` before the "@" for narrow
    screens). Without JS: "everyday.astronomy.website [at] gmail [dot] com"
    (filled in at build time). Checked: no generated HTML contains the
    address or `mailto:` (`build/i18nPages.test.ts`), no file the page loads
    contains it (`tests/e2e/privacy.spec.ts`), and the built `dist/` has it
    nowhere (grep). A "show e-mail" button was not needed on top.
  - Footer: "Datenschutz · Quelltext auf GitHub" as a list on every
    explainer page and the privacy page. 404 and the root redirect have no
    site footer and stay without the link (404 is a dead end with a link
    home; decision).
  - Review (Workflow 7): texts read in de / en / fr / pl; screenshots at
    1200 and 360 px in all four languages. Found and fixed: the e-mail did
    not wrap at 320 px (reflow test) and then broke inside "com" → `<wbr>`
    before the "@" plus `overflow-wrap: anywhere`. Polish text kept free of
    grammatical gender for the controller.
  - Visual baselines: the full-page screenshots of moon path and sunset
    (desktop + mobile) regenerated for the new footer and reviewed. The old
    desktop baselines were stale (header without the "Sonne, Erde, Mond"
    link from 0025) but passed within `maxDiffPixelRatio: 0.0005` –
    regenerated here; no task needed beyond that.
  - Found (Workflow 9): the orrery's "things to try" links are 39 px tall
    (< 44 px) → **task 0047** (Phase 1, after 0045). The 44 px check now
    includes links on the privacy page only.
  - Imprint split out → **task 0048** (parked, owner decision).
- 2026-12-01 – Owner gave the contact e-mail and made the privacy policy the
  next task (spam protection: req. 3a). Controller name still to ask.
- 2026-11-27 – Task created on owner request; scheduled first in the remaining
  Phase 0 because the live site is affected now.
- 2026-11-27 – Owner: avoid an imprint if possible (no published address);
  discuss later. Privacy policy and font self-hosting are not blocked by this.
- 2026-11-27 – **Req. 4 (self-hosted fonts) done.** Owner chose "fonts only
  for now"; privacy policy waits for controller name + e-mail.
  - Files: `src/styles/fonts.css` + `src/styles/fonts/*.woff2` are the exact
    woff2 files Google Fonts served on 2026-11-27 (variable files for Inter,
    Outfit, Bodoni Moda incl. `opsz`, IBM Plex Sans; static 400/500 for IBM
    Plex Mono). Subsets: latin, latin-ext **and greek** – the sunset page uses
    δ, γ, ε in IBM Plex Sans; without the greek subset those glyphs fell back
    to a system font (caught by the screenshot diff). Inter greek included for
    symmetry. 14 woff2 files, ~440 kB in total; a page downloads only the faces and
    subsets it renders.
  - Linked from both pages as `<link rel="stylesheet" href="./src/styles/fonts.css">`
    (relative). Vite bundles it with hashed asset names and applies the base
    path; raw files also work for the current classic publishing from `main`.
  - Licences: full SIL OFL 1.1 texts with copyright lines (taken from the
    `@fontsource/*` packages) in `src/styles/fonts/LICENSES/`.
  - Verification (Playwright, clock fixed to 2026-06-21 12:00 UTC, reduced
    motion, full-page screenshots at 1200 px and 360 px): **pixel-identical**
    before/after in the dev server, in `vite preview` of the build with
    `BASE_PATH=/astronomy-website/`, and as raw static files. Request log: only
    same-origin hosts.
  - Pre-existing, not changed here: `index.html` at 360 px has
    `document.documentElement.scrollWidth` 416 (body has `overflow-x: clip`).
    Check in 0002 / 0009.
  - Hand-offs written: 0008 (move fonts into shared styles), 0016 (Google Fonts
    finding resolved, `font-src 'self'`). Still to do with the privacy policy:
    footer links (req. 5), CLAUDE.md footer rule (req. 6 – the privacy-update
    rule is already in), hand-offs to 0012/0013/0014.
