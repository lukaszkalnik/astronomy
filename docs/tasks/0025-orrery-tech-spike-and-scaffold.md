# 0025 – 3D model: rendering decision, shared design and page scaffold

- **Status:** done
- **Phase:** 4
- **Depends on:** – (Phase 1 done). The epic comes next, before Phase 2 and Maintenance (owner decision, 2026-11-29; previously scheduled last)
- **Estimate:** M

Part of the epic **3D Sun–Earth–Moon model** (Roadmap, Phase 3): tasks
0025–0030. This file holds the design shared by the whole epic; the other
tasks refer to it.

## Goal
Decide how the 3D scene is rendered, write down the shared design of the
epic, and ship an empty but complete new explainer page (all four languages,
nav link, CSP, smoke test) with a spinning test sphere, so tasks 0026–0030
only add content.

## Context – the epic

A new explainer: a 3D simulation of the Sun–Earth–Moon system (an
*orrery* / German *Tellurium*). The visitor zooms continuously between

- **space view:** camera outside the Earth's orbit, the whole system visible
  (Sun, Earth's orbit, Earth with tilted axis, Moon and its orbit), and
- **surface view:** the observer standing on the Earth's surface at a chosen
  place, seeing the Sun and Moon move across the sky above the horizon,

and tilts / pans the camera by grabbing (mouse drag, touch drag). Time runs
at a chosen speed, so the visitor sees days, months, seasons and the Moon's
phases emerge from the geometry.

### Shared design decisions (binding for 0026–0030)

1. **Slug and paths:** `orrery` (code, folder `src/pages/orrery/`, i18n
   namespace `orrery`), page `/{lang}/orrery.html`. UI title in German e.g.
   „Sonne, Erde, Mond in 3D" (final wording in 0030). `Explainer.slug`
   union gets `"orrery"`.
2. **Physics comes from the astronomy core.** Positions are the existing
   Schlyter models (`sunEcliptic`, `moonEcliptic`) turned into 3D vectors by
   new pure functions in `src/lib/astro` (task 0026). The page never has its
   own ephemeris. In the surface view the Sun and Moon must stand where
   `sunMoonPosition()` says (same model as the moon path page).
3. **Frames:** world frame = heliocentric ecliptic of date, right-handed, x
   towards the vernal equinox, z towards the ecliptic north pole, unit AU.
   Earth orientation from obliquity (`obliquityDeg(tMs)`) and sidereal time
   (`localSiderealTimeDeg`). The renderer converts to its own (y-up) frame in
   one place only.
4. **Scale (the hard part).** At true scale the Earth (r ≈ 4.3 × 10⁻⁵ AU) is
   invisible from outside its orbit and the Moon's orbit (0.0026 AU) is
   smaller than the Sun's radius (0.0047 AU). So:
   - a **scale blend** `s ∈ [0, 1]` derived from the camera distance: `s = 0`
     (space view) uses schematic sizes – Sun, Earth and Moon enlarged, the
     Moon's distance enlarged – chosen so all are visible and the Moon's orbit
     lies clearly outside the Earth; `s = 1` (near the Earth and on the
     surface) uses true sizes and distances. Between them sizes and the
     Earth–Moon distance are interpolated (logarithmically).
   - **Directions are always true**: the Moon's direction from the Earth, the
     axis tilt, the Sun's direction. Only lengths are exaggerated. (Optional
     switch: exaggerate the Moon's 5.1° orbital inclination so the nodes are
     visible – decide in 0027.)
   - The page always shows whether the view is to scale ("not to scale:
     Earth ×N") – lay readers must not learn wrong proportions.
   - The scale mapping is a pure, unit-tested function
     (`src/pages/orrery/scale.ts`).
5. **Camera modes, one continuous zoom:** orbit camera around a target
   (Sun → Earth as the camera comes closer, smooth hand-over), then descent to
   the observer; on the surface the camera is the observer's eye: grab = look
   around (azimuth / altitude), zoom = field of view. Details in 0028/0029.
6. **Time:** explicit page state `tMs`; play / pause, speed presets, date /
   time input, "now". No autoplay with `prefers-reduced-motion`. Animation via
   `requestAnimationFrame`, paused while the tab is hidden or the canvas is
   off screen.
7. **Rendering code is split by concern** (`render/` per body / overlay,
   camera, input, scene graph) and stays < 300 lines per file. Everything
   that is math (scale, camera matrices, picking the target, observer frame)
   is pure and unit-tested; the GPU code is covered by E2E and visual tests.

## Requirements
1. **Rendering: three.js (recommended, owner agrees).** Confirm with a short
   spike, then record measurements in "Notes / log":
   - **Why three.js:** its orbit-camera control gives drag to tilt / pan,
     wheel and pinch zoom, damping and limits (most of 0028); a logarithmic
     depth buffer handles the distance range from beyond the Earth's orbit
     (~1.5 × 10⁸ km) down to the observer's eye without flicker; spheres,
     textures, lighting (the Sun as point light) and labels attached to 3D
     objects (CSS2D) are built in. Hand-written WebGL 2 would mean
     ~500–800 lines of own GPU code plus our own depth-range solution.
   - **Costs accepted:** first runtime dependency of the site; ~450–600 KB
     minified / ~120–150 KB gzip, loaded only by this page; monthly releases
     (r170, r171 …) may break the API, so every Dependabot bump is checked
     against the visual baselines.
   - **Dependency check (CLAUDE.md):** the `three` package has no
     dependencies and no install script (`hasInstallScript` in the
     lockfile), MIT licence, actively maintained – verify and record the
     version. Pin the exact version; `@types/three` as dev dependency. Import
     only what is used (`three` core + `three/addons/...` modules needed),
     no CDN (bundled from `'self'`).
   - **Spike checks:** bundle size of the page (record), 60 fps on Pixel 7
     emulation with CPU throttling, works in headless Chromium for E2E and
     `@visual` (SwiftShader; note launch flags if needed), CSP `'self'`
     without `'unsafe-eval'`.
   - **Fallback:** if the spike fails one of these checks, fall back to hand-
     written WebGL 2 and record why. Canvas 2D only if WebGL is unusable.
2. **Page scaffold:** `src/pages/orrery/page.html` (from an existing
   template, CSP, site header / footer placeholders), `main.ts`, `i18n.ts`,
   `state.ts` (typed state: `tMs`, speed, playing, camera), `style.css`
   (imports base / site / fonts, maps tokens), registry entry in
   `src/content/explainers.ts`, nav title `common.navOrrery` and a page title /
   intro in de, en, fr, pl.
3. A full-width canvas (`role="img"`, `aria-label` from the catalog) that
   draws one lit, rotating test sphere with three.js; device pixel
   ratio capped (e.g. 2) for performance.
4. **No WebGL:** if the context cannot be created, the page shows a short
   localized message instead of the canvas, and no console error.
5. Root redirect, 404 and hreflang include the new page automatically (check).

## Out of scope
Real positions (0026), the scene (0027), camera interaction (0028), surface
view (0029), explanatory content (0030).

## Acceptance criteria
- [x] three.js spike measurements recorded in "Notes / log" (bundle size,
      fps, headless rendering); dependency check (version, licence,
      maintenance, `hasInstallScript`) written here; `npm audit` clean
- [x] Rendering code wraps three.js behind the page's own modules (scene,
      camera, bodies), so math stays pure and testable without the GPU
- [x] `/{lang}/orrery.html` builds in all four languages, appears in the nav
- [x] E2E smoke: page loads without console errors, canvas non-empty, no
      horizontal scroll at 360 px; WebGL-unavailable fallback tested
- [x] `@visual` baseline of the scaffold canvas (or a documented reason why
      WebGL screenshots are not deterministic and what replaces them)
- [x] Texts and screenshots reviewed (Workflow 7)
- [x] `npm run check`, build and E2E green
- [x] CLAUDE.md layout updated (`src/pages/orrery/`, any new rule for GPU code)

## Open questions
- Final page name in the four languages (can wait until 0030).

## Notes / log
- 2026-11-28: Owner chose three.js over hand-written WebGL 2 (reasons in
  requirement 1). Earlier draft said "~150 KB min" – corrected: ~150 KB is
  gzip, ~450–600 KB minified.
- 2026-11-29: **Spike passed – three.js it is** (no fallback to WebGL 2 needed).
  - **Dependency check:** `three@0.187.0` (released 2026-10-30), pinned
    exactly in `dependencies`; `@types/three@0.187.0` (dev, exact). MIT,
    no dependencies, no install scripts (no `hasInstallScript` for either
    package in the lockfile; the only one remains `fsevents`), maintained by
    mrdoob / Mugen87 with monthly releases. `npm audit`: 0 vulnerabilities.
    Imports: `three` core only (no addons needed yet; `OrbitControls` comes
    with 0028).
  - **Bundle:** the orrery page's main chunk is 538 kB minified / 133 kB
    gzip (estimate was 450–600 / 120–150). The other pages' chunks are
    unchanged (21.6 kB and 34.0 kB). `chunkSizeWarningLimit: 600` in
    `vite.config.ts` with a comment.
  - **Speed:** Pixel 7 emulation in headless Chromium (SwiftShader, i.e. CPU
    rendering – a harsher case than a real phone GPU): 60 fps, and 60 fps
    with 4× CPU throttling (`Emulation.setCPUThrottlingRate`). Pixel ratio
    capped at 2 (`renderPixelRatio`).
  - **Headless:** WebGL 2 works out of the box in headless Chromium (ANGLE →
    SwiftShader, no launch flags). The `@visual` baseline is byte-stable
    over 5 repeated runs; reduced motion + fixed clock fix the rotation.
    Only console output: a "GPU stall due to ReadPixels" *warning* while
    Playwright screenshots, not an error.
  - **CSP:** `'self'` only, no `'unsafe-eval'` needed (site.spec CSP test
    passes for all four orrery pages).
  - `logarithmicDepthBuffer` is on from the start (needed for the zoom range).
- 2026-11-29: Implementation notes.
  - The page creates the WebGL 2 context itself and passes it to
    `WebGLRenderer`; without a context it shows `orrery.noWebgl` (three.js
    would otherwise throw and log a console error).
  - A WebGL canvas reads back blank via `toDataURL`, so the smoke test
    counts colours in a CDP screenshot of the canvas (a string, so the spec
    needs no Node `Buffer` type).
  - The fallback test found that `hidden` lost against `#scene { display:
    block }`; `base.css` now has `[hidden] { display: none !important }`
    (no other page uses `hidden`, no visual change elsewhere).
  - Default camera looks from the vernal-equinox direction so the 23.44°
    axis tilt (towards ecliptic longitude 90°) leans sideways on screen; the
    first try looked along the tilt and the sphere seemed upright.
  - A play/pause button is part of the scaffold: an auto-moving figure needs
    a way to stop it (WCAG 2.2.2), and with reduced motion it starts paused.
  - Nav title: „Sonne, Erde, Mond" / "Sun, Earth, Moon" / « Soleil, Terre,
    Lune » / „Słońce, Ziemia, Księżyc"; page title „Sonne, Erde, Mond in 3D".
    Both may change in 0030.
- 2026-11-29: Review (Workflow 7): screenshots of de/en/fr/pl at 1280 and
  360 px, paused and spinning, and the no-WebGL message – no overlaps or
  cut-off text; all texts read in four languages. Findings:
  - With a third explainer the site nav **wraps to a second row at 360 px**
    in every language (all links visible, ≥ 44 px, within the width; the
    mobile full-page baselines of the other pages grew by 44 px and were
    regenerated and reviewed). This is close to the resume trigger of the
    parked landing page task 0013 – recorded there for the owner to decide.
  - Minor: at the sphere's silhouette, short bits of grid line peek past the
    edge (lines are drawn just above the surface). Irrelevant for the test
    sphere, which 0027 replaces; 0027 has a requirement for the Earth's grid.
