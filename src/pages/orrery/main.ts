/** Entry point of the 3D model page (orrery.html, epic tasks 0025–0030). */

import "./style.css";
import earthTextureUrl from "./assets/earth.webp";
import { byId } from "../../i18n/dom";
import { orreryLoaders } from "../../i18n/orrery";
import { initPageI18n } from "../../i18n/page";
import { createUrlSync } from "../shared/shareLink";
import { interpolateCamera, PRESET_ANIMATION_MS, systemViewCamera } from "./camera";
import { wireControls } from "./controls";
import type { Text } from "./i18n";
import { startLoop } from "./loop";
import { createSceneRenderer } from "./render/renderer";
import { readSceneTheme } from "./render/theme";
import { advance, createState, MAX_FRAME_MS, type OrbitCamera, type OrreryState } from "./state";
import { orrerySearch, parseOrreryUrl } from "./url";

const tx: Text = await initPageI18n("orrery", orreryLoaders);
const canvas = byId("scene", HTMLCanvasElement);
const fig = byId("sceneFig", HTMLDivElement);

// A moment and a view from the link win; otherwise "now", seen as the whole system (task 0010).
const fromUrl = parseOrreryUrl(location.search);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
let st: OrreryState = createState(
  fromUrl.tMs ?? Date.now(),
  reducedMotion,
  fromUrl.camera ?? systemViewCamera(aspect),
);
// The address bar carries `d` only once the visitor has chosen a moment (or the link had one),
// and the camera only once the visitor has moved it (task 0028).
let linkedTime = fromUrl.tMs !== undefined;
let linkedCamera = fromUrl.camera !== undefined;
const urlSync = createUrlSync(() =>
  orrerySearch(linkedTime ? st.tMs : null, linkedCamera ? st.camera : null),
);

/** A camera move to a preset in progress (task 0028). */
let flight: { from: OrbitCamera; to: OrbitCamera; elapsedMs: number } | null = null;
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

/** Draw the state; a drag or zoom of the visitor comes back as a new camera. */
function draw(): void {
  if (!renderer) return;
  const cam = renderer.render(st);
  if (cam !== st.camera) {
    st = { ...st, camera: cam };
    cameraChosen();
  }
  controls?.show(st);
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
          const u = flight.elapsedMs / PRESET_ANIMATION_MS;
          st = { ...st, camera: interpolateCamera(flight.from, flight.to, u) };
          if (u >= 1) flight = null;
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

const controls = renderer
  ? wireControls({
      tx,
      getState: () => st,
      now: () => Date.now(),
      update(next, timeSet) {
        const paused = st.playing && !next.playing;
        st = next;
        // The link follows a chosen moment, and the moment where the visitor paused.
        if (timeSet || paused) {
          linkedTime = true;
          urlSync.schedule();
        }
        draw();
        loop?.wake();
      },
      moveCamera(to, animate) {
        flight = animate && !reducedMotion ? { from: st.camera, to, elapsedMs: 0 } : null;
        if (!flight) st = { ...st, camera: to };
        cameraChosen();
        draw();
        loop?.wake();
      },
    })
  : null;

if (!renderer) {
  // No WebGL: a short explanation instead of an empty figure (task 0025).
  canvas.hidden = true;
  for (const id of ["scaleBadge", "readout", "viewControls", "timeControls", "viewHelp"]) {
    byId(id, HTMLElement).hidden = true;
  }
  byId("noWebgl", HTMLParagraphElement).hidden = false;
} else {
  new ResizeObserver(() => {
    renderer.resize();
    draw();
  }).observe(canvas);
  draw();
}
