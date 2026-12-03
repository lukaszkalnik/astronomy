/** Entry point of the 3D model page (the start page /{lang}/index.html, epic tasks 0025–0030, 0044). */

import "./style.css";
import earthTextureUrl from "./assets/earth.webp";
import { byId } from "../../i18n/dom";
import { orreryLoaders } from "../../i18n/orrery";
import { initPageI18n } from "../../i18n/page";
import { loadLocation, saveLocation } from "../shared/location";
import { createUrlSync } from "../shared/shareLink";
import { PRESET_ANIMATION_MS, systemViewCamera } from "./camera";
import { wireControls } from "./controls";
import { createFigureLabels } from "./figureLabels";
import type { Text } from "./i18n";
import { startLoop } from "./loop";
import { createSceneRenderer } from "./render/renderer";
import { readSceneTheme } from "./render/theme";
import {
  advance,
  createState,
  MAX_FRAME_MS,
  speedForView,
  type OrreryState,
  type SpeedBeforeLanding,
} from "./state";
import { orrerySearch, parseOrreryUrl, viewFromUrl } from "./url";
import { flightDepth, interpolateView, orbitView, zoomDepth, type ViewState } from "./view";

const tx: Text = await initPageI18n("orrery", orreryLoaders);
const canvas = byId("scene", HTMLCanvasElement);
const fig = byId("sceneFig", HTMLDivElement);

// A moment, a view and a place from the link win; otherwise "now", seen as the
// whole system, at the stored place (task 0010). A place from a link is not stored.
const fromUrl = parseOrreryUrl(location.search);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
const urlLocation = fromUrl.location;
const stored = loadLocation();
let st: OrreryState = createState(fromUrl.tMs ?? Date.now(), reducedMotion, {
  view: viewFromUrl(fromUrl) ?? orbitView(systemViewCamera(aspect)),
  location: {
    latDeg: urlLocation?.latDeg ?? stored.latDeg,
    lonDeg: urlLocation?.lonDeg ?? stored.lonDeg,
  },
  enlargeSky: fromUrl.enlargeSky ?? false,
});
// The address bar carries `d` only once the visitor has chosen a moment (or the link had one),
// the camera once the visitor has moved it (task 0028), the place once chosen – and with
// any view on the way down, whose sky depends on it (task 0029).
let linkedTime = fromUrl.tMs !== undefined;
let linkedCamera = fromUrl.camera !== undefined;
let linkedPlace = urlLocation !== undefined;
const urlSync = createUrlSync(() =>
  orrerySearch({
    tMs: linkedTime ? st.tMs : null,
    view: linkedCamera ? st.view : null,
    location: linkedPlace || (linkedCamera && st.view.descent > 0) ? st.location : null,
    enlargeSky: st.enlargeSky,
  }),
);

/** A camera move to a preset in progress (tasks 0028, 0029). */
let flight: { from: ViewState; to: ViewState; elapsedMs: number; durationMs: number } | null = null;
const cameraChosen = (): void => {
  linkedCamera = true;
  urlSync.schedule();
};

const renderer = createSceneRenderer(
  canvas,
  readSceneTheme(),
  earthTextureUrl,
  () => {
    // The Earth's map has loaded: draw again; tests wait for this mark.
    draw();
    fig.dataset.ready = "true";
  },
  {
    damping: !reducedMotion,
    onInputStart() {
      // A drag or zoom takes over from a preset move.
      flight = null;
      loop?.wake();
    },
    onInput: () => loop?.wake(),
  },
);
const viewControls = byId("viewControls", HTMLElement);
const badge = byId("scaleBadge", HTMLElement);
const labels = createFigureLabels(
  byId("figLabels", HTMLDivElement),
  canvas,
  () => [badge, ...viewControls.children],
  tx,
);

/** Descent of the last drawn view, and the speed a landing slowed down (task 0039). */
let descentBefore = 0;
let speedBeforeLanding: SpeedBeforeLanding = null;

/** Draw the state; a drag or zoom of the visitor comes back as a new view. */
function draw(): void {
  if (!renderer) return;
  const drawn = renderer.render(st);
  if (drawn.view !== st.view) {
    st = { ...st, view: drawn.view };
    cameraChosen();
  }
  // On the way down time runs at most one hour per second; back in orbit as before.
  ({ st, remembered: speedBeforeLanding } = speedForView(st, descentBefore, speedBeforeLanding));
  descentBefore = st.view.descent;
  // Texts first: the labels keep clear of the scale badge as it now reads.
  controls?.show(st, drawn.pose.skyFade > 0 ? drawn.bodyScale : 1);
  labels.update(drawn, st);
}

const loop = renderer
  ? startLoop(
      canvas,
      () => st.playing || flight !== null || renderer.cameraMoving(),
      (dtMs) => {
        const wasPlaying = st.playing;
        st = advance(st, dtMs);
        if (flight) {
          flight.elapsedMs += Math.min(dtMs, MAX_FRAME_MS);
          const u = flight.elapsedMs / flight.durationMs;
          st = { ...st, view: interpolateView(flight.from, flight.to, u) };
          if (u >= 1) {
            flight = null;
            // The link shows where the flight ended, not where it started.
            urlSync.schedule();
          }
        }
        draw();
        // Time stopped at the end of the model's range: the link keeps that moment.
        if (wasPlaying && !st.playing) {
          linkedTime = true;
          urlSync.schedule();
        }
      },
    )
  : null;

/**
 * Preset flights take `PRESET_ANIMATION_MS` for an ordinary move and up to
 * `MAX_FLIGHT_FACTOR` times that for the long way down to the surface, whose
 * descent counts extra (view.ts `flightDepth`, task 0039).
 */
const MAX_FLIGHT_FACTOR = 4;
function flightMs(from: ViewState, to: ViewState): number {
  const span = Math.abs(flightDepth(zoomDepth(to)) - flightDepth(zoomDepth(from)));
  return PRESET_ANIMATION_MS * Math.min(MAX_FLIGHT_FACTOR, Math.max(1, span / 6));
}

const controls = renderer
  ? wireControls({
      tx,
      getState: () => st,
      now: () => Date.now(),
      update(next, linked, speedChosen) {
        if (speedChosen) speedBeforeLanding = null;
        const paused = st.playing && !next.playing;
        const enlargeToggled = next.enlargeSky !== st.enlargeSky;
        st = next;
        if (linked === "place") {
          linkedPlace = true;
          saveLocation(st.location);
        }
        // The link follows a chosen moment, and the moment where the visitor paused.
        if (linked === "time" || paused) linkedTime = true;
        if (linked !== undefined || paused || enlargeToggled) urlSync.schedule();
        draw();
        loop?.wake();
      },
      moveCamera(to, animate) {
        // A flight down to the ground slows time from the start, not only once it descends.
        if (to.descent > 0 && st.view.descent === 0) {
          const slowed = speedForView({ ...st, view: to }, 0, speedBeforeLanding);
          st = { ...slowed.st, view: st.view };
          speedBeforeLanding = slowed.remembered;
        }
        flight =
          animate && !reducedMotion
            ? { from: st.view, to, elapsedMs: 0, durationMs: flightMs(st.view, to) }
            : null;
        if (!flight) st = { ...st, view: to };
        cameraChosen();
        draw();
        loop?.wake();
      },
    })
  : null;

if (!renderer) {
  // No WebGL: a short explanation instead of an empty figure (task 0025).
  canvas.hidden = true;
  for (const id of [
    "scaleBadge",
    "readout",
    "viewControls",
    "timeControls",
    "placeControls",
    "viewHelp",
    "tryIt",
  ]) {
    byId(id, HTMLElement).hidden = true;
  }
  byId("noWebgl", HTMLDivElement).hidden = false;
} else {
  new ResizeObserver(() => {
    renderer.resize();
    labels.remeasure();
    draw();
  }).observe(canvas);
  // Label sizes change once the web fonts are in.
  void document.fonts.ready.then(() => {
    labels.remeasure();
    draw();
  });
  draw();
}
