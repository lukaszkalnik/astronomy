# CLAUDE.md

Guidance for working in this repository. Read this first, pull `main` (Workflow 0),
then `docs/Roadmap.md`
and the task file you are working on in `docs/tasks/`.

> **Standing owner rule – every problem you run into becomes a task, at once.**
> Anything found while working – a failing `npm audit`, a red or skipped CI
> step, a flaky test, a slow page, a visual glitch, a review leftover, a
> limitation you accepted – is written down as an open task on the Roadmap
> *when you find it* (new task file + Roadmap row, or a requirement in an
> existing todo task) and **prioritised**: anything that blocks CI,
> deployment or security goes to the top ("Next" note in `docs/Roadmap.md`).
> Mentioning it in the chat summary or in a finished task's log is **not**
> enough. Details: Workflow 9.

## What this project is

**Everyday Astronomy Page** – a physics & astronomy website of interactive
explainers for lay people. UI languages: German (source), English (fallback),
French, Polish (task 0014), each under its own path prefix `/de/ /en/ /fr/ /pl/`.

- Landing page with a contents index of all explainers (task 0013, parked until
  the header nav can no longer show all explainers).
- `/{lang}/moon-path.html` – **Mondbahn** (moon path): how high Sun and Moon stand
  over a day, a year and the 18.6-year nodal cycle.
- `/{lang}/sunset.html` – **Sonnenuntergang**: why sunsets last longer or shorter
  depending on season and latitude.
- `/{lang}/` (index.html, the start page since task 0044, first in the nav) –
  **Sonne, Erde, Mond in 3D** (epic, tasks 0025–0030):
  3D Sun–Earth–Moon model with three.js; so far the space view (real
  positions, orbits, enlarged sizes with a "not to scale" badge), time
  controls (task 0027) and the camera: drag / wheel / pinch / keys, presets
  "whole system" and "Earth", continuous zoom with Sun → Earth target
  hand-over (task 0028), and the surface view: zooming on down lands at the
  chosen place – sky, horizon, Sun and Moon at true altitude / azimuth
  (task 0029); labels in the scene, "things to try" buttons (one day, month,
  year, 18.6 years), glossary and the "not to scale" explanation (task 0030);
  seamless landing, twilight glow and bright stars, camera kept out of the
  Sun, unambiguous orbit labels (task 0036); the five naked-eye planets in
  the night sky (task 0037); calm motion – throttled readout with a phase
  icon, labels that keep their spot, fixed orbit dashes, time slowed to
  ≤ 1 h/s on the ground, a gentle landing and a take-off detent (task 0039).
  Landing looks up so the sky fills the figure (horizon ~18 % above the
  bottom, from the figure's aspect), compass labels on the zenith side of
  the horizon, the Earth's orbit cut behind the camera and faded with
  distance in close-ups (task 0046).
  On the ground a wide view (stereographic, up to 200° across: E–S–W on a
  laptop and an upright phone), Sun and Moon enlarged in wide views and true
  when zoomed in, the Moon's dark side faintly shown, a level horizon (task 0040).
  Shared design of the epic (frames, scale blend, camera) in task 0025.
  Without WebGL 2 it shows a message that links the other explainers
  (`<!-- other-explainers -->`, `build/siteChrome.ts`).
- `/{lang}/privacy.html` – privacy policy (task 0017; German is binding),
  linked from every page's footer. The imprint is parked (task 0048).
- `/index.html` sends visitors to their browser language (English fallback);
  `/404.html` shows "not found" in all languages.

The pages are static and run entirely in the browser. No backend, no tracking, no
accounts. Computation is done client-side with simplified orbital formulas
(~0.5° accuracy).

> Current state: both pages are migrated to the structure below (tasks 0002,
> 0003) and share the astronomy core `src/lib/astro/` through its public API
> `index.ts` (task 0004; models, sources and accuracy in its README).

## Tech stack (target)

| Concern       | Choice                                   | Why |
|---------------|------------------------------------------|-----|
| Language      | **TypeScript**, `strict: true`           | The math is full of degrees/radians, ms/days, lat/lon – types catch unit mix-ups. |
| Build / dev   | **Vite** (multi-page app, vanilla TS)    | Zero-config dev server, static output, one entry per page. |
| UI            | **No framework.** DOM + SVG via safe builders (`svgEl`) / Canvas 2D | Pages are small; a framework adds weight without benefit. Revisit only via a roadmap task. |
| 3D            | **three.js** (exact version pinned), on pages where 3D pays off (decided per task) | Orbit camera, log depth buffer, lighting; reasons and spike in task 0025. The site's only runtime dependency. |
| Unit tests    | **Vitest**                               | Native to Vite, fast, TS out of the box. |
| E2E / smoke   | **Playwright**                           | Pages render, no console errors, key interactions work. |
| Lint          | **ESLint** (flat config) + `typescript-eslint` (type-checked rules) | |
| Format        | **Prettier**                             | No style debates. |
| CI            | GitHub Actions                           | audit → format → lint → typecheck → test → build → e2e; Dependabot weekly |
| Hosting       | GitHub Pages, published via GitHub Actions (`dist/` artifact) | https://lukaszkalnik.github.io/astronomy/ |
| Node          | LTS (26.x), pinned via `.nvmrc` and `engines`; `@types/node` on the same major (Dependabot ignores its majors) | |

Do not add runtime dependencies without a clear reason written in the task file.
Dev dependencies are fine. Prefer the platform (Intl, SVG, Canvas) over libraries.

## Target layout

```
index.html  404.html  de/ en/ fr/ pl/   # GENERATED by build/i18nPages.ts (gitignored) – do not edit
build/
  i18nPages.ts              # Vite plugin: page templates + catalogs → localized HTML
  siteChrome.ts             # shared site header (nav of all explainers) + footer markup
  *.test.ts                 # generated pages; no hard-coded UI strings in pages/templates
src/
  content/
    explainers.ts           # registry of all explainers (slug, path, nav key) – pages + nav; first = start page
    contact.ts              # controller name + contact e-mail (kept in parts, spam-safe) – task 0017
  lib/
    astro/                  # PURE astronomy math – no DOM, no Date.now(), no globals
      index.ts              # public API – pages import only from here (ESLint-enforced)
      README.md             # models, sources, accuracy
      time.ts               # julian date, Schlyter day number, day start, unit constants
      angles.ts             # deg/rad, normDeg [0,360), wrapDeg180 [-180,180)
      obliquity.ts          # OBLIQUITY_J2000_DEG, obliquityDeg(tMs)
      sun.ts  moon.ts       # ephemerides (Schlyter), solarDeclinationDeg
      coords.ts             # ecliptic → equatorial → horizontal, sidereal time
      position.ts           # topocentric Sun/Moon position + illuminated fraction
      phases.ts             # findLunarPhase, moonPhaseName (returns a key)
      sunsetGeometry.ts  vec3.ts  mat3.ts
      bodies.ts             # AU_KM, Earth / Sun / Moon radii (named constants with source)
      vectors.ts            # 3D: Sun / Earth / Moon vectors, ecliptic of date, AU (task 0026)
      earthOrientation.ts   # Earth axis + rotation, observerFrame (east/north/up), horizontalInFrame
      brightStars.ts stars.ts  # ~100 brightest stars (Yale BSC5), direction of date (precession) – task 0036
      planets.ts            # Mercury … Saturn (Schlyter), vectors + magnitude – task 0037
      reference*.test.ts    # checks against JPL Horizons (alt/az, phases; 3D vectors)
      *.test.ts             # unit tests next to the code
    format.ts               # locale-aware formatting helpers (Intl)
    urlState.ts             # URL parameter parsing/writing (strict, pure) – task 0010
    urlSync.ts              # throttled replaceState, clipboard copy (browser objects injected)
    canvas.ts  color.ts     # Canvas 2D helpers (fitCanvas, setLabelFont, fitLabelText, fitLabelLines), hex → rgba
    labelLayout.ts          # label placement: candidate spots clear of labels and lines
  i18n/
    common/ moonPath/ sunset/ orrery/ privacy/  # catalogs per namespace: de.ts (source), en.ts, fr.ts, pl.ts,
                            #   optional en-US.ts (partial, US spelling), index.ts (type + lazy loaders)
    locales.ts              # LANGS, pickLanguage (root redirect), formatLocale (en-US, de-AT …)
    translate.ts            # t(): {name} interpolation, Intl.PluralRules plurals
    rich.ts                 # <strong>/<em> allowed in messages, nothing else
    template.ts             # build-time template filling (pure)
    catalogs.ts             # all catalogs statically – build and tests only, never in pages
    page.ts                 # initPageI18n(): lang from <html lang>, loads catalogs, en-US swap
    dom.ts                  # tiny DOM helpers (byId, svgEl, richNodes, applyMessages)
    GLOSSARY.md             # astronomy terms in de/en/fr/pl, style per language
  pages/
    moon-path/              # page.html (template), main.ts, i18n.ts, state.ts, url.ts, update.ts, controls.ts, data.ts, render/*.ts, style.css
    sunset/                 # page.html, main.ts, i18n.ts, state.ts, url.ts, scene.ts, update.ts, animation.ts, controls.ts, theme.ts,
                            #   slopeGeometry.ts (crossing, fall-line split, windows / traces) + slopeCamera.ts (stages,
                            #   pose, projection with near plane) of the "one slope, two paths" figure (task 0049),
                            #   render/*.ts (sky, skyParts, skyLabels, skyCompass = that figure, Canvas 2D; orbit; horizon race)
    orrery/                 # page.html, main.ts, i18n.ts, state.ts, url.ts, timeInput.ts, controls.ts, loop.ts,
                            #   frame.ts (world ↔ three.js frame), scale.ts (scale blend), scene.ts (layout, orbits),
                            #   camera.ts (orbit camera: limits, target hand-over, keys, presets, flight),
                            #   view.ts (whole camera: orbit → descent → look, one zoom path), pose.ts (camera pose),
                            #   projection.ts (perspective … stereographic, task 0040),
                            #   sky.ts (observer's sky, sky colours), compass.ts, tours.ts ("things to try"),
                            #   labelSpots.ts + labelPlacement.ts (pure: where labels go, never overlapping),
                            #   orbitLine.ts (Earth's orbit cut behind the camera, faded with distance),
                            #   figureLabels.ts (HTML labels over the canvas),
                            #   render/*.ts (three.js wrapped: renderer, cameraRig (OrbitControls + own zoom / look),
                            #   bodies, orbits, sky (surface scene), theme),
                            #   assets/ (Earth map + LICENSES/)
    shared/                 # used by several pages: shareLink.ts (address bar + "copy link"),
                            #   location.ts (place presets, site.location storage, place/lat/lon URL codec, place menu)
                            #   phaseIcon.ts (Moon phase icon: moon path, orrery readout)
    privacy/                # page.html, main.ts (assembles the e-mail link), style.css – task 0017
    language-select/        # page.html + main.ts of the root redirect
    not-found/              # page.html + style.css of 404.html
  styles/
    tokens.css              # shared tokens (--bg, --text, --accent, --font-display …): the site's one look
    base.css                # reset, focus, form control base; imports tokens.css
    site.css                # site header/nav/footer – tokens only
    components.css          # shared page components (bands, headings, cards, chips, sliders, legends, glossary)
    fonts/<family>.css      # @font-face per family + woff2 files + LICENSES/
tests/e2e/                  # Playwright specs; fonts.conf = fixed text rendering for the browser (task 0050)
tests/fixtures/             # characterisation fixtures (e.g. legacy page output)
scripts/                    # one-off Node scripts (fixture generators)
docs/
  Roadmap.md
  tasks/NNNN-task-name.md
```

## Commands

(keep this list in sync with `package.json`)

```
npm ci                 # install exact deps
npm run dev            # Vite dev server (generates the localized HTML first; open /de/ or /)
npm run build          # typecheck + production build into dist/ (BASE_PATH env sets the base, default /)
npm run preview        # serve dist/
npm run lint           # eslint
npm run format         # prettier --write
npm run format:check   # prettier --check (CI)
npm run typecheck      # tsc --noEmit for src/ and the config files
npm run test -- --coverage  # unit tests with v8 coverage (90 % lines in src/lib)
npm test               # vitest run (unit)
npm run test:watch
npm run bench          # vitest benchmarks (*.bench.ts, e.g. yearData), not part of npm test
npm run test:e2e       # playwright: builds, starts vite preview, runs tests/e2e (desktop + Pixel 7)
                       # BASE_PATH=/astronomy/ tests the Pages build; CI=1 skips the build step
npm run test:visual    # only the @visual screenshot comparisons (Linux only)
npm run test:visual:update  # regenerate the screenshot baselines (review the PNG diff!)
npm run check          # lint + typecheck + test – run before every commit
npm audit --audit-level=high  # dependency audit (also runs in CI)
```

## Development rules

### Workflow
0. **Pull `main` before starting a task** (owner rule, 2026-12-03). Run
   `git fetch origin main` and merge it into the working branch
   (`git merge --ff-only origin/main`, or a normal merge if the branch has
   its own commits) *before* reading the Roadmap and picking the task – the
   Roadmap on an outdated branch can name a task that is already done.
1. Every non-trivial change belongs to a task in `docs/tasks/`. If none exists,
   write one first (copy `docs/tasks/0000-template.md`), then implement.
2. Work through the task's acceptance criteria; tick them off in the task file
   and set its `Status`. Update `docs/Roadmap.md` when a task is done.
3. `npm run check` must be green before committing. Do not commit with failing
   tests, lint errors or `// @ts-ignore` / `eslint-disable` without a comment why.
4. Small, focused commits. Commit messages in English, imperative mood, prefixed
   with the task id when applicable: `0004: extract moon ephemeris into src/lib/astro`.
5. **One task per session – stop after each task.** When a task is finished and
   tested (Definition of done met, committed and pushed), **stop and wait** so the
   owner can clear the context. Do not start the next task on your own, even if
   it is obvious which one comes next. End with a short summary: what was done,
   test results, open points, and the suggested next task.
6. **Hand-off lives in the repo, not in the chat.** Because context is cleared
   between tasks, everything the next session needs must be written down before
   stopping: task file `Status`, ticked criteria, decisions and leftovers in
   "Notes / log", Roadmap status, and CLAUDE.md if rules or commands changed.
   A new session starts by reading CLAUDE.md, `docs/Roadmap.md` and the task file.
7. **Always review texts and screenshots yourself after a change** (owner
   rule). Do not hand the review to the owner. After every change to UI text
   or anything visible:
   - **Texts:** read every changed message in all four languages (de, en +
     en-US, fr, pl) as a lay reader: correct physics, terms as in
     `src/i18n/GLOSSARY.md`, every symbol and term defined (see "UI, content
     and accessibility"), natural wording, consistent with the rest of the page.
   - **Screenshots:** take Playwright screenshots of the affected pages and
     figures at desktop and 360 px – in the languages with the longest
     strings (usually fr, pl) and in the states the change touches (e.g.
     each season, polar day) – and look at them: overlaps, cut-off or
     wrapping text, labels on lines, wrong highlighted controls, contrast.
     Also look at every regenerated visual baseline before committing.
   - **Animations: always a video analysis** (owner rule, task 0039).
     Anything that moves (time running at each speed, preset flights,
     zoom / descent / take-off, labels following bodies) is checked on a
     recording, not on stills: record with Playwright (`recordVideo` in
     `browser.newContext`, into the scratchpad), cut it into frame sheets
     (`ffmpeg -i v.webm -vf "fps=2,scale=500:-1,tile=4x3" f_%02d.png`, more
     fps for fast motion) and look at them; for flicker also log label
     positions / texts every ~100 ms. Look for jumping or flickering text
     and labels, duplicates, parts that turn or pop, too sudden or too slow
     moves.
   - Fix what you find, or record it as a leftover in the task's
     "Notes / log"; mention the review and its findings in the summary.
   - **Every leftover must land in an open, prioritised task on the
     Roadmap** (Workflow 9) – a new task file (+ Roadmap row) or a
     requirement added to an existing todo task. A note in a finished task's
     log alone gets lost after the context is cleared.
8. **Merge to `main` without a PR.** When the owner asks to merge, and CI is
   green on the branch head, merge or fast-forward locally and push `main`
   directly; do not open a pull request. (Dependabot PRs are still reviewed and
   merged as PRs.)
9. **Track every problem as a prioritised task – immediately** (owner rule,
   2026-12-01). Whenever you encounter an issue – in your own change or not,
   pre-existing or new, inside or outside the task's scope (security audit
   findings, CI failures or skipped CI steps, flaky or failing tests,
   performance regressions, visual or text problems, accepted compromises) –
   do this before moving on:
   - fix it if it belongs to the current task, **or** create a task file
     (`docs/tasks/NNNN-….md` from the template, with context: where, how
     found, evidence) or add a requirement to an existing **todo** task;
   - add it to `docs/Roadmap.md` and **rank it**: blockers (CI red, audit
     high/critical, deployment broken, security, data loss) go first and into
     the "Next" note at the top of the Roadmap; the rest by user impact;
   - link it from the current task's "Notes / log" and name it, with its
     priority, in the end-of-task summary.
   A problem that is only in the chat or only in a finished task's log is
   lost when the context is cleared – that counts as not done.

### Architecture
- **Separate math from rendering.** Everything in `src/lib/astro/` is a pure
  function of its inputs: no DOM, no `window`, no `Date.now()`, no module state.
  Time is always passed in explicitly. This is what makes it testable.
- **Page state is explicit.** One typed state object per page; rendering reads
  state, event handlers update state and call a single `render()`/`update()`.
- **Refactors preserve behaviour.** When moving code, first pin current output
  with characterisation tests, then move. Visual output must not change unless
  the task says so.
- No hidden globals. Export what is shared; keep the rest module-private.
- Keep files small and cohesive (guideline: < 300 lines). Split render code by
  figure (sky, year, cycle, orbit, horizon …).

### TypeScript
- `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` on.
- No `any`. Use `unknown` + narrowing at boundaries (e.g. `localStorage`, URL params).
- Name units in identifiers or types: `altDeg`, `azDeg`, `tMs`, `jd`, `latDeg`,
  `rad`. Consider branded types (`type Deg = number & {__unit:"deg"}`) for the
  core API. Never mix degrees and radians silently.
- Prefer `const`, small pure functions, early returns. Explain non-obvious
  formulas with a short comment and a source (e.g. "Schlyter, *How to compute
  planetary positions*", Meeus chapter).

### Testing
- **Unit-test all of `src/lib/`.** Target ≥ 90 % line coverage there; rendering
  code is covered by E2E smoke tests instead.
- Astronomy tests compare against authoritative reference values (JPL Horizons,
  USNO, timeanddate.com for rise/set and phase times) with an explicit tolerance
  that reflects the model accuracy, e.g. `expect(altDeg).toBeCloseTo(ref, 0)` or
  a custom `toBeWithinDeg(ref, 0.5)`. Record the source in the test.
- Tests involving local time must set the timezone explicitly
  (`TZ=Europe/Berlin` in the Vitest config) – never depend on the machine's TZ.
- Bug fix ⇒ first a failing test that reproduces it.
- E2E: each page loads without console errors, main figures render non-empty,
  core controls change the output, layout has no horizontal scroll at 360 px.
  Specs in `tests/e2e/` (helpers in `helpers.ts`); time is faked with
  `page.clock` (sunset animation: `install` + `pauseAt`, then `runFor`).
  A new page or figure gets its smoke test in the same change.
  Accessibility (task 0009): `tests/e2e/a11y.spec.ts` runs axe (WCAG 2.2
  AA + best practice) on every generated page – zero violations; a new page
  goes into its list. `site.spec.ts` checks CSP meta, same-origin requests
  and ≥ 44 px controls on every page. If the
  installed Chromium does not match the Playwright version (e.g. a cloud
  container with `/opt/pw-browsers`), set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`
  instead of running `playwright install` – but **not for `@visual`**: the
  screenshots need the exact Chromium of the pinned Playwright. In the cloud
  container install it into a scratch dir:
  `PLAYWRIGHT_BROWSERS_PATH=<scratch>/pw npx playwright install chromium`,
  then run the tests with the same `PLAYWRIGHT_BROWSERS_PATH`.
- Visual regression (task 0019): `tests/e2e/visual/*.spec.ts`, tagged
  `@visual`, baselines in `tests/e2e/__screenshots__/{project}/…` (Linux
  Chromium only; left out on other platforms). **An intended visual change ⇒
  regenerate the affected baselines in the same change** (`npm run
  test:visual:update`, or the "Update screenshots" workflow, which uploads
  them as an artifact) and look at every changed PNG before committing. A new
  figure gets an element screenshot. A Playwright version bump (Dependabot)
  can change rendering: regenerate and review baselines before merging it.
  Tolerance (task 0050): `threshold: 0.2` per pixel and at most
  `maxDiffPixels: 10` differing pixels per figure shot (100 for the full
  pages, `FULL_PAGE`) – an absolute count, because one small label is only
  ~30 px. Text renders alike in the container and CI only through the fixed
  fontconfig `tests/e2e/fonts.conf` (`FONTCONFIG_FILE` in
  `playwright.config.ts`); keep it. The orrery shots also compare the shown
  figure labels by key (`expectFigureLabels` in
  `tests/e2e/visual/visual.ts`): a change in which labels show updates that
  list in the same change.

### UI, content and accessibility
- **English in code:** all identifiers (variables, functions, types, CSS
  classes, ids), file and directory names / paths, code comments, commit
  messages and docs are **English**. Pages are named in English in code and
  paths: Mondbahn → `moon-path` (`moonPath`), Sonnenuntergang → `sunset`;
  the German names appear only as UI text. The site has no users yet, so URLs and
  storage keys can still be renamed freely (no redirects or migrations).
- UI copy is written for lay people: calm, clear, no jargon without explanation.
- **Structure longer texts** (owner rule, task 0035): no walls of text. A
  text longer than about three sentences (≈ 60 words) is split into short,
  titled sections (a real heading `h2`/`h3`/`h4` in the right hierarchy, not
  bold text), each answering one question ("What do the colours mean?",
  "What does the button do?"). One idea per paragraph; steps and options as
  lists. **Terms go into a glossary layout** – a definition list
  (`<dl>`: term in `<dt>`, one or two plain sentences in `<dd>`) next to the
  figure that shows them – instead of being defined inline in a running
  caption. Colour keys are a legend (swatch + label), not prose. Explanations
  of a control sit next to that control. Check every structured text at 360 px
  (Workflow 7).
- **Every angle and variable is defined where it first appears** (owner rule,
  task 0022): in the text (what it measures, where it is counted from, sign or
  direction), or by pointing to the figure/control that shows it – ideally
  both. Applies to symbols in prose and formulas (φ, δ, γ, A …) and to plain
  angles shown as numbers (e.g. the Moon's height in degrees). A symbol used
  only in a figure label is defined in the page text. Reuse the names from
  `src/i18n/GLOSSARY.md`.
- **Explain astronomy terms a lay reader may not know** (owner rule, task
  0023) where they first appear – celestial equator, tropic, solstice,
  azimuth, refraction … – in plain words, and mark the term in the figure
  where it appears (canvas/SVG label) or add a small picture (e.g. the Earth
  figure on the sunset page) when no figure shows it.
  German is the source language; every user-visible string comes from the
  i18n catalogs (`src/i18n/`), never hard-coded in HTML or TS
  (`build/hardcodedStrings.test.ts` flags prose literals in `src/pages` and
  text in templates). New strings need all four languages (de, en, fr, pl) in
  the same change – the type of the catalog enforces complete keys. See
  "Localization" below.
- Mobile-first: must work at 360 px width, touch targets ≥ 44 px, no horizontal
  page scroll.
- Respect `prefers-reduced-motion` (no autoplay animation when set).
- Every figure has `role="img"` and a meaningful `aria-label` that states
  what it currently shows (updated on render via `setAttribute`, no
  `aria-live`); all controls have labels and are keyboard operable; visible
  `:focus-visible` styles. A draggable figure gets a keyboard alternative
  (arrow keys on the focused figure, or a `role="slider"`); sliders get
  `aria-valuetext` and a name without the changing value.
- Colour contrast WCAG AA for text. Do not encode information by colour alone.
- Dates, times, numbers and plurals via `Intl` with the active locale
  (`Intl.PluralRules` – Polish has several plural forms); times are shown in the
  device timezone. Never format numbers by string concatenation (decimal comma
  in de/fr/pl).
- `localStorage` access always wrapped in `try/catch` (private mode, blocked storage).
- Keep pages fast: no blocking third-party scripts.
- **No third-party requests.** Fonts are self-hosted (one CSS file per family
  in `src/styles/fonts/<family>.css`, imported only by the pages that use it, +
  `src/styles/fonts/*.woff2`, `font-display: swap`, licences in
  `src/styles/fonts/LICENSES/`); no CDNs, analytics or embeds. A new font
  weight or subset is added there as a committed woff2 file. If a page uses
  characters outside latin/latin-ext (e.g. Greek δ γ ε φ), include that subset.
- Any new processing of personal data (e.g. geolocation, new storage) updates
  the privacy policy (`privacy.html`, task 0017) in the same change.

### Security & privacy
The site is static, so the risks are the supply chain (npm, GitHub Actions),
CI/deploy permissions, DOM injection once URL or user input arrives, and
visitor privacy. Background and review findings: task 0016.

- **DOM:** no `innerHTML` / `outerHTML` / `insertAdjacentHTML` /
  `document.write` with data that did not come from code constants. Untrusted
  data (URL params, `localStorage`, user input, geolocation, external
  responses) goes into the DOM only via `textContent` / `setAttribute` / safe
  builders in `src/i18n/dom.ts`, or as numbers formatted with `Intl`. A
  constant-only template that must use `innerHTML` gets an
  `eslint-disable-next-line` with the reason (ESLint enforces this rule in TS).
  No `eval`, `new Function`, `javascript:` URLs or string arguments to
  `setTimeout`/`setInterval`.
- **CSP:** every migrated page has a `<meta http-equiv="Content-Security-Policy">`
  (see `src/pages/moon-path/page.html`: `'self'` only, no inline scripts or styles). So no
  `<script>`/`<style>` blocks and no `style="…"` attributes in page HTML, and
  no `setAttribute("style", …)`; use classes (or `el.style.x` from TS). The
  dev server relaxes only `style-src` (Vite injects CSS as `<style>`; plugin
  `relaxCspInDev` in `vite.config.ts`).
- **Boundaries:** every value from outside the code (URL, `localStorage`,
  form input, geolocation) is parsed from `unknown` with validation (type,
  finiteness, range, allow-list for enums) and falls back to a default.
  Never trust a stored or URL value. Malicious input gets a test proving it is
  rendered inert (e.g. `?place=<img src=x onerror=alert(1)>`).
- **Privacy:** no third-party requests at runtime (see UI rules), no
  analytics or tracking. Geolocation only on user action; the position never
  leaves the device. New processing of personal data updates `privacy.html`.
- **Links:** `target="_blank"` always with `rel="noopener noreferrer"`.
- **GitHub Actions:** least-privilege `permissions` (workflow default
  `contents: read`; write scopes only on the job that needs them); no
  `pull_request_target`; never interpolate untrusted event data
  (`${{ github.head_ref }}`, PR titles, branch names) inside `run:` – pass it
  via `env:`; all actions pinned to a full commit SHA with the tag in a
  comment (`uses: actions/checkout@<sha> # v7.0.1`); `persist-credentials:
  false` on checkout when the job does not push.
- **Dependencies:** install with `npm ci` only (the lockfile is the source of
  truth). A new dependency needs a reason in the task file; check maintenance,
  download numbers and install scripts (`hasInstallScript` in the lockfile)
  before adding it. CI runs `npm audit --audit-level=high`; Dependabot
  proposes weekly updates (review its PRs like any other change).
- **Secrets:** the site needs none. Never commit tokens, keys or `.env*`
  files (ignored in `.gitignore`).

### Shared design (task 0008)
- One look for the whole site (task 0045): the token defaults (night blue,
  moon silver, sun coral; Outfit titles, Inter text). Every page's
  `style.css` starts with `@import` of `src/styles/base.css` (which imports
  `tokens.css`), `site.css`, `components.css` (explainer pages: bands,
  headings, `.lede`, `.eyebrow`, `.card`, `.chip`, range sliders, `.leg`
  legends, `.terms` glossary) and the font files it uses; its `:root` holds
  only page-only figure colours (`--scene-*`, `--figure-mark`, `--dusk-top`).
  A component that two pages need goes into `components.css`, not into both
  pages. Shared components use only token names, never a page colour.
- Canvas figure labels use Inter like the other pages' figure labels
  (`setLabelFont` / `fitLabelText` / `fitLabelLines` in `src/lib/canvas.ts`).
- Header and footer are static markup from `build/siteChrome.ts`, inserted at
  build time (no JS); the current page gets `aria-current="page"`. Every
  new page uses the `<!-- site-footer -->` placeholder, so it links the
  privacy policy (task 0017).
- Personal data of the owner (name, e-mail) lives only in
  `src/content/contact.ts`, never in catalogs or templates; the e-mail never
  appears in clear in generated HTML or built JS (tests in
  `build/i18nPages.test.ts`, `tests/e2e/privacy.spec.ts`).

### Domain notes / gotchas
- Time is handled as Unix ms (`t`). Julian date: `t / 86_400_000 + 2440587.5`.
- Pages import astronomy only from `src/lib/astro` (index.ts), never from its
  modules (ESLint `no-restricted-imports`). New public functions are exported
  there with JSDoc and units. `moonPhaseName()` returns a key
  (`"waxingCrescent"` …); the display text comes from the page / i18n catalog.
- Obliquity: `obliquityDeg(tMs)` for real dates (moon path), the constant
  `OBLIQUITY_J2000_DEG` for the timeless sunset explainer. Never a new literal.
- Reference values for astronomy tests: the JPL Horizons API
  (`https://ssd.jpl.nasa.gov/api/horizons.api`, `APPARENT=AIRLESS`) is
  reachable from the cloud container; USNO's API is not. Record query and
  retrieval date in the test (see `src/lib/astro/reference.test.ts`).
- Azimuth convention: degrees from North, clockwise (N=0, E=90, S=180, W=270).
- Moon altitude includes topocentric parallax correction; no atmospheric
  refraction yet (see roadmap). Document any change in accuracy on the page.
- The Moon-phase icon is mirrored on the southern hemisphere (`lat < 0`).
- **URL state (task 0010):** moon path (`moon-path.html`) `?d=<UTC, YYYY-MM-DDTHH:MMZ>&place=<slug>`
  or `&lat=…&lon=…`; sunset `?lat=<0…72>&day=<1…366>&view=<0…1>` (`view` = camera of the slope figure, written once moved, task 0049); orrery (the start page `/{lang}/`) `?d=…` (written once the
  visitor picks a moment or pauses) `&dist=<AU>&az=<deg>&el=<deg>` (written
  once the visitor moves the camera) `&desc=<0…1>&laz=&lalt=&fov=` (on the way
  down / on the ground, task 0029; `fov` = field of view across the figure, 2…200°, task 0040) `&place=…` (once chosen, or with a
  descent) `&big=1` (Sun and Moon always enlarged, at least ×5). Codecs in
  `src/pages/*/url.ts` (built on `src/lib/urlState.ts`); priority URL >
  `localStorage` > default. The address bar follows user changes only
  (`createUrlSync`, `replaceState`, throttled); opening a page never adds
  parameters, and a URL location is not saved to `localStorage`. A new
  control that changes what a link should show gets a parameter, a round-trip
  test and an E2E check (`tests/e2e/url-state.spec.ts`).
- The moon path page and the orrery share the chosen location: `localStorage`
  key `site.location` (`{"lat":…,"lon":…}`, parsed by `parseStoredLocation`),
  presets and URL codec in `src/pages/shared/location.ts` (task 0029); place
  names are `common.place…` keys.
- Polar day/night: `sunsetGeometry()` (`src/lib/astro/sunsetGeometry.ts`) returns a
  discriminated union `{ state: "ok", … } | { state: "night" } | { state: "midnight" }`;
  every consumer must handle all three states.
- Sunset page canvas colours come from the CSS custom properties in
  `src/pages/sunset/style.css` (read by `theme.ts`); never hard-code a hex value in TS.
  The same holds for the orrery's 3D scene (`src/pages/orrery/render/theme.ts`).
- **3D / GPU code (orrery, task 0025):** three.js may be used on any page
  where a task decides it helps (owner, 2026-12-03); it is imported only in
  the page's `render/` folder (orrery: `src/pages/orrery/render/`); everything else on the page (state, frames,
  scale, camera math, geometry) is pure and unit-tested without a GPU. World
  frame = heliocentric ecliptic, z-up; the conversion to three.js's y-up frame
  is `toRenderFrame()` in `frame.ts` and nowhere else. The WebGL 2 context is
  created by the page (`createSceneRenderer` returns `null` without WebGL, and
  the page shows a message). A WebGL canvas reads back blank via
  `toDataURL`, so E2E checks screenshot it (`tests/e2e/orrery.spec.ts`);
  headless Chromium renders with SwiftShader, which is deterministic for
  `@visual`. Every three.js bump (Dependabot) is checked against the visual
  baselines. The camera state (`ViewState` in `view.ts`: orbit camera,
  descent, look) is ours: `render/cameraRig.ts` lets three.js `OrbitControls`
  turn drags into orbit moves (its zoom is off), handles wheel / pinch along
  the one zoom path of `view.ts` and the look drag on the ground, and reads
  the state back each frame; limits, the Sun → Earth target hand-over,
  keyboard steps, presets and keeping the camera out of the enlarged Sun
  (`keepOutOfSun`) live in the pure `camera.ts` / `view.ts`, the
  descent's camera pose in `pose.ts`. Zooming out on the ground first pulls
  against it (`zoomWithDetent`, `TAKE_OFF_PULL_E`); preset flights move in
  `flightDepth` (descent stretched); entering the descent caps the speed
  (`speedForView`, task 0039). Orbits are sampled from whole periods after
  J2000 (`orbitStartMs`), so the dashes never turn; label spots are kept
  between frames (`placeLabels(…, kept)`) while the scale does not jump;
  a request with `preferFirst` (compass points) returns to its first spot
  as soon as it is free (task 0046). The look on landing comes from
  `landingLook(sky, lat, aspect)` / `landingAltDeg(aspect)` in `sky.ts`
  (`DEFAULT_LOOK` is only the fallback). GPUs drop a line segment with an
  end behind the camera: the Earth's orbit is drawn from `orbitInFront`
  (`orbitLine.ts`: cut in front of the camera, faded beyond 10–30 camera
  distances); any new long line seen from close by needs the same. The surface view is its own small
  scene in the observer's local frame (`render/sky.ts`, conversion
  `localToRenderFrame()` in `frame.ts`), drawn over the space scene and
  faded in at the end of the descent, its horizon lowered to the Earth's
  limb as seen from the camera until the space scene is gone
  (`pose.horizonDipDeg`, task 0036). Its projection (task 0040) is the
  family of `projection.ts` (r = (1+p) sin θ / (cos θ + p): p = 0
  perspective … 1 stereographic), applied in every sky material's vertex
  shader (`render/sky.ts`, after `project_vertex`) and in `projectDirection`
  for the labels; p > 0 only once the space scene is hidden (`pose.stereo`),
  so the space camera stays a three.js perspective one. The roll goes to zero
  before the sky shows (`levelUp`); Sun / Moon size on the ground:
  `skyBodyScale` (≥ 28 px at the view's centre, true when zoomed in); its Sun / Moon directions come from
  `sky.ts` and match `sunMoonPosition()` within 0.1° (`sky.test.ts`).
  Labels in the figure (task 0030) are HTML over the canvas: `labelSpots.ts`
  turns the scene into candidate boxes, `labelPlacement.ts` picks the first
  free (and `accept`ed: orbit labels never nearer the other orbit) one per label in priority order (clear of other labels, the bodies'
  discs, the preset chips and the badge; no room ⇒ hidden), and
  `#figLabels[data-mode]` says which set shows (`space` / `surface` /
  `none`). The figure's aria-label is throttled to once a second while time
  runs. three.js is its own chunk (`manualChunks` in `vite.config.ts`;
  budget in task 0030). The
  Earth map loads asynchronously; `#sceneFig[data-ready]` marks
  the first frame with it, and tests wait for that. Sizes in the scene come
  only from `scale.ts` (Earth's distance from the Sun is always true,
  directions are never changed); positions only from `scene.ts`.
- `[hidden]` always hides (`display: none !important` in `base.css`), so
  `el.hidden = true` works on elements with a `display` rule.

### Localization (task 0014)
- **Add a string:** add the key to the German catalog of its namespace
  (`src/i18n/{common,moonPath,sunset}/de.ts`), then to `en.ts`, `fr.ts`,
  `pl.ts` (the `satisfies` type makes a missing or extra key a compile error;
  `catalogs.test.ts` checks placeholders, empty strings, French spacing).
  British spelling in `en.ts`; a US variant goes into `en-US.ts`. Translate for
  lay people (not literally), keep terms consistent with `src/i18n/GLOSSARY.md`,
  and review each language in a separate pass.
  - In HTML: put `data-i18n="ns.key"` on an **empty** element (content) or
    `data-i18n-ATTR="ns.key"` (e.g. `aria-label`, `content`) in the page
    template `src/pages/*/page.html`. Messages may contain `<strong>`/`<em>`
    only. Language-neutral content (formulas) gets `translate="no"`.
  - In TS: `tx.t("key", { name: value })` with the page's `Text` handle
    (`src/pages/*/i18n.ts`); numbers, dates, times via `tx.fmt.*`
    (`src/lib/format.ts`), never by hand. Years go in as strings (no
    grouping). Plurals: a `{ one, few, many, other }` message plus `count`.
  - Canvas text has unknown length: draw it through `fitLabelText()` (or
    `fitLabelLines()` for a title that may wrap); SVG labels must not assume
    German length. Labels that move with the figure (sunset sky) pick a spot
    with `src/lib/labelLayout.ts` so they never overlap each other or lines,
    and keep it from frame to frame (`keptCandidate`: candidates with stable
    ids, sides (`groups`) and offsets (`lanes`) so labels slide instead of
    flipping or nudging, memory owned by the page, `#sky[data-label-spots]`,
    tasks 0052, 0054). The sunset page keeps spots only while the camera moves
    or a latitude / Earth drag is held; any other change and the drag's end
    place them afresh, so still states are reproducible (tasks 0054, 0055).
- **Add a language:** add it to `LANGS`, `DEFAULT_LOCALE` and `OG_LOCALE` in
  `src/i18n/locales.ts`; add `xx.ts` to every namespace folder, its loader in
  each `index.ts` and its catalogs in `catalogs.ts`; add it to the glossary and
  to the E2E `LANGS` in `tests/e2e/i18n.spec.ts`. The build then generates
  `/xx/…`, hreflang links and the root/404 entries.
- **Add a page:** a template `src/pages/<page>/page.html` (copy one; keep the
  `<!-- site-header -->` / `<!-- site-footer -->` placeholders), a namespace
  folder in `src/i18n/`, an entry in `src/content/explainers.ts` (generates the
  page and its nav link) and its nav title (`common.nav…`) in all languages.
- Generated HTML (`/index.html`, `/404.html`, `/de/` …) is rewritten on every
  `vite` / `vite build`; never edit it. Catalog changes restart the dev
  server; template changes reload it.
- Files imported by `vite.config.ts` (build/, `src/content/explainers.ts`, catalogs, `locales.ts`,
  `template.ts`, `rich.ts`, `translate.ts`) use explicit `.ts` import
  extensions and no directory imports, so Vite's native config loader can
  load them.
- Formatting locale: the most specific `navigator.languages` entry of the page
  language (`en-US`, `de-AT`), else `de-DE`/`en-GB`/`fr-FR`/`pl-PL`. E2E runs
  with `locale: "de-DE"`; other locales via `test.use({ locale })`.

## Definition of done
- Acceptance criteria in the task file met and ticked.
- `npm run check` and `npm run build` green; E2E green if UI changed.
- No new violations of the Security & privacy rules; `npm audit` shows no
  high/critical issues (in particular in dependencies added by the task) –
  a finding that is not the task's own (e.g. a new advisory) is not ignored:
  it becomes a top-priority task (Workflow 9) before you stop.
- CI checked on the pushed head: a red or skipped CI step is a finding too
  (Workflow 9).
- **Every problem encountered during the task is an open, prioritised task on
  the Roadmap** (Workflow 9) and named in the summary.
- Texts and screenshots reviewed by Claude (Workflow 7): all four languages,
  desktop and 360 px, affected states; findings fixed or tracked in an open
  Roadmap task.
- Docs updated: README (user-facing), CLAUDE.md (if rules/commands changed),
  Roadmap + task status.
- Committed and pushed; then **stop and wait** for the owner (see Workflow 5).
