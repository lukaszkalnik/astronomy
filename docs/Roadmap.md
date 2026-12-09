# Roadmap – Everyday Astronomy Page

Status legend: ⬜ todo · 🟦 in progress · ✅ done · ⏸ parked

> **Next:** 0038 (needs the owner's phone; now also
> the upright landing view of 0046), then Phase 2 (0011 first). (0057, the
> low `minimatch` audit finding, is done – `npm audit` is clean; 0021, Node
> 26 LTS, is done and merged.) 0020 (TypeScript 7,
> Dependabot PR #2, red CI) stays parked until typescript-eslint supports
> TS 7 (re-checked 2026-12-01). (0042, the critical `cross-spawn` audit
> finding that blocked CI, is fixed; 0017's privacy policy is live; 0044 and
> 0046, the 3D model as start page and its ground view framing, are done;
> 0055, the flaky sunset `@visual` shots, is done – CI green again;
> the imprint, 0048, is skipped for now – owner, 2026-12-03; 0050, the
> too loose visual tolerance, is done; 0049, the sunset "one slope, two
> paths" figure, is done; 0045, the sunset page in the site's one design,
> is done; 0054, the sunset label polish, is done – its leftovers are 0056
> (cosmetic, low); 0053, the sunset figure at full width with a slider that
> acts from its first step, is done; 0052, sunset labels that keep their
> spots in the fly-in, is done – its small leftovers are 0054; 0047, 44 px
> text links, is done.)

Each item links to a task file in [`tasks/`](tasks/). Items in later phases
without a task file are ideas; write the task file (from
[`0000-template.md`](tasks/0000-template.md)) before starting them.

## Phase 0 – Foundation (make it a project)

Goal: same two pages, same look and behaviour, but built from typed, tested,
linted modules and deployed automatically.

Rows are listed in the order to work on them. Task numbers are IDs, not the
order (they stay stable so commit prefixes and cross-references keep working).

| Step | # | Task | Depends on | Status |
|------|---|------|------------|--------|
| 1 | 0001 | [Tooling setup: Vite, TypeScript, ESLint, Prettier, Vitest](tasks/0001-tooling-setup.md) | – | ✅ |
| 2 | 0005 | [CI pipeline on GitHub Actions](tasks/0005-ci-pipeline.md) | 0001 | ✅ |
| 3 | 0017 | [Privacy policy and imprint (+ self-hosted fonts)](tasks/0017-privacy-policy-and-imprint.md) | 0001 | ✅ (imprint → 0048, parked) |
| 4 | 0016 | [Security & privacy rules and security review](tasks/0016-security-rules-and-review.md) | 0005 | ✅ (owner checklist open) |
| 5 | 0018 | [Rename the project to "astronomy"](tasks/0018-rename-project-astronomy.md) | 0016 | ✅ |
| 6 | 0006 | [Deploy to GitHub Pages](tasks/0006-deploy-github-pages.md) | 0005, 0018 | ✅ |
| 7 | 0002 | [Migrate Mondbahn page into Vite structure](tasks/0002-migrate-moon-path-page.md) | 0001 | ✅ |
| 8 | 0003 | [Migrate Sonnenuntergang page into Vite structure](tasks/0003-migrate-sunset-page.md) | 0001 | ✅ |
| 9 | 0007 | [E2E smoke tests with Playwright](tasks/0007-e2e-smoke-tests.md) | 0002, 0003 | ✅ |
| 10 | 0019 | [Visual regression snapshots](tasks/0019-visual-snapshots.md) | 0007 | ✅ |
| 11 | 0004 | [Extract astronomy core into `src/lib/astro` with unit tests](tasks/0004-astro-core-library.md) | 0002, 0003 | ✅ |

Why this order:
- **0005 → 0006 first.** The live site
  (https://lukaszkalnik.github.io/astronomy/) is served by classic
  publishing from `main`. Once a page is migrated, its HTML loads TypeScript
  that only works after `npm run build`, so **0006 must be live before any
  migrated page reaches `main`**. Doing CI and deploy first removes that risk;
  CI then grows with each task (e2e job when 0007 lands).
- **0017 first of the rest.** The live site already needs an imprint and
  privacy policy. It also self-hosts the fonts, so the policy can say the site
  makes no third-party requests.
- **0018 before 0006.** The rename may change the repository name and so
  the Pages URL and base path; the deploy should be built on the final name.
- **0016 between CI and deploy.** The deploy workflow is the first with write
  permissions, and 0002/0003 write most of the new code. Security & privacy
  rules (Actions hardening, safe DOM, input validation, no third-party
  requests) should exist before both. The review's deferred fixes are handed to
  the tasks that touch that code.
- **0002, 0003** in either order; each pins current behaviour with
  characterisation tests before moving code.
- **0007 before 0004.** 0004 is the largest refactor (shared astronomy core
  used by both pages); E2E smoke tests on both pages catch regressions in it.
  (0007 was moved from Phase 1 for this reason.)
- **0019 before 0004.** 0004 must not change what users see; screenshot
  baselines of every figure prove that pixel by pixel, which the smoke tests
  (drawn / not drawn, readouts) cannot.

## Phase 1 – Quality

Goal: confidence that changes don't break pages; accessible and consistent.

| Step | # | Task | Depends on | Status |
|------|---|------|------------|--------|
| 12 | 0014 | [Localization: English, French, Polish](tasks/0014-localization-en-fr-pl.md) | 0002, 0003 | ✅ |
| 13 | 0008 | [Shared design tokens, base styles and site navigation](tasks/0008-shared-design-and-navigation.md) | 0002, 0003 | ✅ |
| 13a | 0022 | [Define every angle and variable where it first appears](tasks/0022-define-angles-and-variables.md) | 0014 | ✅ |
| 13b | 0023 | [Explain astronomy terms in text and figures; season chip fix](tasks/0023-explain-astronomy-terms.md) | 0022 | ✅ |
| 13c | 0024 | [Sunset figure label fixes (leftovers from 0023)](tasks/0024-sunset-figure-label-fixes.md) | 0023 | ✅ |
| 13d | 0031 | [Sunset sky figure: zoom from the Earth in space to the observer](tasks/0031-sunset-zoom-from-earth.md) | 0024 | ✅ |
| 14 | 0032 | [Sunset: explain the projected angle γ with a 3D view](tasks/0032-sunset-projected-angle-3d.md) | 0031 | ✅ |
| 14a | 0033 | [Sunset: pause the rotation; Earth or Sun as frame of reference](tasks/0033-sunset-rotation-pause-and-frame.md) | 0032 | ✅ |
| 14b | 0034 | [Sunset: Sun frame shows the sunlight running to the right](tasks/0034-sunset-sun-frame-rays-right.md) | 0033 | ✅ |
| 15 | 0010 | [Shareable state via URL parameters](tasks/0010-url-state.md) | 0004 | ✅ |
| 15a | 0035 | [Structure long texts: sections, legends, glossary layout](tasks/0035-structure-long-texts.md) | 0034 | ✅ |
| 16 | 0009 | [Accessibility audit and fixes](tasks/0009-accessibility-audit.md) | 0007, 0035 | ✅ |
| 16a | 0050 | [Visual baselines miss label and nav changes (tolerance too loose)](tasks/0050-visual-baselines-too-tolerant.md) | 0019 | ✅ |
| 16b | 0049 | [Sunset: "one slope, two paths" – show why the crossing angle differs](tasks/0049-sunset-one-slope-two-paths.md) | 0032–0035 | ✅ |
| 16b1 | 0053 | [Sunset figure: full page width, and the camera slider acts from its first step](tasks/0053-sunset-figure-full-width-and-slider-start.md) | 0049 | ✅ |
| 16c | 0045 | [Sunset page in the same design as the other two pages](tasks/0045-sunset-design-like-other-pages.md) | 0008, 0044 | ✅ |
| 16c2 | 0055 | [Flaky sunset `@visual` shots: label spots depend on frame history](tasks/0055-flaky-sunset-visual-label-spots.md) | 0052 | ✅ |
| 16d | 0047 | [44 px touch targets for text links on the explainer pages](tasks/0047-orrery-small-text-links.md) | 0009 | ✅ |
| 16e | 0051 | [Back-to-back local E2E runs fail on Vite's preview lock](tasks/0051-e2e-preview-lock-back-to-back.md) | 0007 | ⬜ |
| 16f | 0052 | [Sunset figure: labels keep their spot during the fly-in](tasks/0052-sunset-label-spots-during-fly-in.md) | 0049 | ✅ |
| 16g | 0054 | [Sunset figure: last label polish (γ on phones, path label nudges)](tasks/0054-sunset-label-polish.md) | 0052 | ✅ |
| 16h | 0056 | [Sunset figure: label leftovers (fade on side change, far horizon label)](tasks/0056-sunset-label-leftovers.md) | 0054 | ⬜ |

Why this order:
- **0014 first:** every later task adds UI strings; the later localization
  comes, the more strings must be retrofitted.
- **0032 next** (owner decision, 2026-11-29): the true sunset angle is the
  page's core idea; explaining it comes before the infrastructure tasks.
- **0010** after the UI structure is settled, so URL parameters cover the
  final controls (and 0012 builds on it).
- **0035 before 0009** (owner request, 2026-11-29): the sunset captions read
  as walls of text on phones; restructuring changes headings and layout,
  which the audit should check in their final form.
- **0009 last:** audit the finished Phase 1 UI once instead of re-auditing
  after each change. Accessibility rules in CLAUDE.md still apply to every
  task before that.
- **0045** (owner request, 2026-12-01) reopens Phase 1: the sunset page
  still has its own look from before 0008 (ink / brass, Bodoni + Plex);
  after 0044, so the main page is settled before the shared components are
  pulled together.
- **0049 before 0045** (owner request, 2026-12-03): the sunset figure is
  rebuilt (side view → fly-in → observer view with fall-line arrows and a
  traced projection; Earth zoom and long maths removed). The redesign then
  restyles the final figures instead of ones that are about to go.
- **0053** (owner feedback, 2026-12-04, done): the new sunset figure
  looked broken (slider start did nothing) and was too narrow.
- **0047** (found in 0017, 2026-12-02, done): two orrery links were 39 px tall;
  small, after 0045 (or together with it).
- **0050** (found in 0046, 2026-12-03) went first of the open Phase 1
  tasks: stale screenshot baselines passed CI, so the visual check could
  miss real regressions.
- **0052** (found in 0049's video review, 2026-12-04; extended by 0045's
  review, done 2026-12-05): labels of the sunset figure jumped sides
  mid-flight and crowded on phones.
- **0054** (found in 0052, 2026-12-05, done): one γ label across a window edge
  on phones, path labels nudging 10 px; cosmetic, after 0047.
- **0056** (found in 0054, 2026-12-05): a fade for the one remaining label
  move, a far horizon label, two tight spots; cosmetic, lowest of Phase 1.
- **0051** (found in 0050, 2026-12-03): back-to-back local E2E runs can
  fail on Vite's preview lock; local only, small, any time.

Parked (owner decision, 2026-11-29):

| # | Task | Resume when | Status |
|---|------|-------------|--------|
| 0048 | [Imprint (Impressum)](tasks/0048-imprint.md) | the owner asks for it (skipped for now, owner decision 2026-12-03) | ⏸ |
| 0013 | [Landing page with contents index](tasks/0013-landing-page.md) | the site header nav can no longer show all explainers (e.g. no longer fits at 360 px). Since 0025 (3 explainers) the nav wraps to two rows at 360 px – owner to decide | ⏸ |

## Phase 4 – Epic: 3D Sun–Earth–Moon model (orrery) – done

A new explainer page (`/{lang}/`, the start page since task 0044; first
`/{lang}/orrery.html`): a 3D simulation of the
Sun–Earth–Moon system. The visitor zooms continuously from outside the
Earth's orbit (whole system visible) down to an observer on the Earth's
surface (Sun and Moon moving across that place's sky), and tilts / pans the
camera by grabbing. Shared design (frames, scale blend, camera modes):
[task 0025](tasks/0025-orrery-tech-spike-and-scaffold.md).

**Next up – before Phase 2 and Maintenance** (owner decision, 2026-11-29;
previously scheduled last). Phase 1 is done, so what the epic needs from it
is in place: URL state (0010) and the accessibility audit (0009) as the
standard to meet. What is still open is built on later instead: refraction
(0011) and free location (0012) start with the moon path page's current
behaviour in the surface view (0029) and are extended to the orrery by 0011
/ 0012 themselves; the language menu (0015) covers the orrery page like any
other. If 0017's privacy policy is still open when 0029 lands, 0029's
storage change goes into it.

| Step | # | Task | Depends on | Status |
|------|---|------|------------|--------|
| E1 | 0025 | [three.js setup and spike, shared design, page scaffold](tasks/0025-orrery-tech-spike-and-scaffold.md) | – (Phase 1 done) | ✅ |
| E2 | 0026 | [Heliocentric positions and Earth orientation in `src/lib/astro`](tasks/0026-orrery-astro-state-vectors.md) | 0025 | ✅ |
| E3 | 0027 | [Space view and time controls](tasks/0027-orrery-space-view.md) | 0025, 0026 | ✅ |
| E4 | 0028 | [Grab to tilt / pan, continuous zoom](tasks/0028-orrery-camera-interaction.md) | 0027 | ✅ |
| E5 | 0029 | [Observer on the Earth's surface](tasks/0029-orrery-surface-view.md) | 0028 | ✅ |
| E6 | 0030 | [Explanations, labels, accessibility, performance](tasks/0030-orrery-content-and-polish.md) | 0029 | ✅ |
| E7 | 0036 | [Follow-ups: landing, sky, camera near the Sun, label spots](tasks/0036-orrery-follow-ups.md) | 0030 | ✅ |
| E8 | 0037 | [Planets in the sky, check on a real phone](tasks/0037-orrery-planets-and-phone-check.md) | 0036 | ✅ |
| E9 | 0039 | [Motion glitches: readout, labels, dashes, landing, take-off](tasks/0039-orrery-motion-glitches.md) | 0037 | ✅ |
| E10 | 0040 | [Wider view on the ground, Moon phase visible, level horizon](tasks/0040-orrery-surface-view-field-and-moon.md) | 0039 | ✅ |
| E11 | 0038 | [Check on a real phone (owner)](tasks/0038-orrery-real-phone-check.md) | 0037 | ⬜ |
| E12 | 0043 | [Fewer repeated degree labels in the wide view](tasks/0043-orrery-zenith-degree-labels.md) | 0040 | ✅ |
| E13 | 0044 | [3D model becomes the main page (`/{lang}/`)](tasks/0044-orrery-as-main-page.md) | – | ✅ |
| E14 | 0046 | [Less ground on landing, compass labels, Earth's orbit near the Earth](tasks/0046-orrery-ground-view-framing-and-labels.md) | 0040, 0043 | ✅ |

Why this order:
- **0025 first:** the rendering library (three.js – the site's first runtime
  dependency, decided by the owner) shapes every later task; its spike
  confirms size, speed and headless rendering before building on it.
- **0026** is pure math (could run in parallel with 0025, but follows it to
  keep one task per session); its consistency test guarantees the surface
  view shows the same sky as the moon path page.
- **0027 → 0028 → 0029:** see the scene, then move around it, then land on
  it; each step is a usable, deployable page.
- **0030 last:** texts and labels are written once the views are final.
- **Before Phase 2** (owner decision, 2026-11-29): the 3D model is the
  site's next big explainer; the Phase 2 tasks improve existing pages and
  carry over to the orrery afterwards (see the requirements in 0011 / 0012).
- **0036** collected the epic's rough edges (done). **0037** added the
  planets (done). **0039** fixed what the owner saw moving (done).
  **0040** gave the ground a wide stereographic view, a visible Moon phase
  and a level horizon (done). **0038** (real-phone check) needs the owner's phone
  and can run any time; it now also covers the wide view's speed. **0043**
  tidied the wide view's degree labels (done). **0044** makes the 3D model
  the page visitors see first (owner request, 2026-12-01; done). **0046** fixes
  what the owner saw on the ground and near the Earth (2026-12-01) – right
  after 0044, since the 3D model is then the first page visitors see (done).

## Phase 2 – Better astronomy

After the Phase 4 epic (owner decision, 2026-11-29).

| Step | # | Task | Depends on | Status |
|------|---|------|------------|--------|
| 17 | 0011 | [Atmospheric refraction and rise/set times](tasks/0011-refraction-and-rise-set.md) | 0004 | ⬜ |
| 18 | 0012 | [Free location choice (geolocation + map/coordinates input)](tasks/0012-free-location.md) | 0010 | ⬜ |
| 19 | 0015 | [Language menu](tasks/0015-language-menu.md) | 0014, 0008 | ⬜ |
| 19a | 0041 | [Southern hemisphere: moon path page and a check of every page](tasks/0041-southern-hemisphere.md) | – | ⬜ |
| — | — | Accuracy page: document model, sources, error vs. JPL Horizons | 0011 | idea |
| — | — | Twilight phases (civil / nautical / astronomical) on the sunset page | 0011 | idea |

0015 (language menu, a Phase 1 task) moved to the end of the current tasks
(owner decision, 2026-11-29): the header language links and the automatic
redirect cover the need until then.

## Phase 3 – More content

Ideas, not yet specified (no task files yet). The 3D model epic is planned
separately as [Phase 4](#phase-4--epic-3d-sunearthmoon-model-orrery--done),
which came first (before Phase 2) and is done (2026-11-30).

- Moon phases explained (why the terminator is curved, earthshine)
- Analemma / equation of time
- Eclipses: why not every full moon (ties in with the 18.6-year cycle)
- Planet visibility tonight
- Physics explainers (the site is physics & astronomy), e.g. pendulum and
  Foucault pendulum, tides, orbits/Kepler's laws, why the sky is blue

## Maintenance

Tooling upgrades that do not change what users see. Pick up between phase
tasks (after the Phase 4 epic, owner decision 2026-11-29).

Open rows in the order to work on them.

| # | Task | Depends on | Status |
|---|------|------------|--------|
| 0042 | [Fix critical npm audit finding (cross-spawn)](tasks/0042-npm-audit-cross-spawn.md) | – | ✅ |
| 0057 | [Low `npm audit` finding: minimatch cache-key bypass](tasks/0057-minimatch-low-audit.md) | – | ✅ |
| 0021 | [Upgrade Node 22 → 26 LTS (with @types/node 26, Dependabot #1)](tasks/0021-node-26-lts.md) | – | ✅ |
| 0020 | [Upgrade to TypeScript 7 (Dependabot #2)](tasks/0020-typescript-7.md) | typescript-eslint TS 7 support | ⏸ blocked upstream |

## Principles

- Every new explainer ships in all four languages and gets an entry in the
  site navigation (and, once 0013 is resumed, on the landing page with
  thumbnail + one-line description).
- Every phase ends in a deployable state.
- Refactoring (Phase 0) must not change what users see.
- Prefer depth (explaining one phenomenon well) over breadth.
