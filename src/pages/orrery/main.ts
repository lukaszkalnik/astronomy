/** Entry point of the 3D model page (orrery.html, epic tasks 0025–0030). */

import "./style.css";
import earthTextureUrl from "./assets/earth.webp";
import { byId } from "../../i18n/dom";
import { orreryLoaders } from "../../i18n/orrery";
import { initPageI18n } from "../../i18n/page";
import { createUrlSync } from "../shared/shareLink";
import { wireControls } from "./controls";
import type { Text } from "./i18n";
import { startLoop } from "./loop";
import { createSceneRenderer } from "./render/renderer";
import { readSceneTheme } from "./render/theme";
import { advance, createState, type OrreryState } from "./state";
import { orrerySearch, parseOrreryUrl } from "./url";

const tx: Text = await initPageI18n("orrery", orreryLoaders);
const canvas = byId("scene", HTMLCanvasElement);
const fig = byId("sceneFig", HTMLDivElement);

// A moment from the link wins; otherwise "now" (task 0010).
const fromUrl = parseOrreryUrl(location.search);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let st: OrreryState = createState(fromUrl.tMs ?? Date.now(), reducedMotion);
// The address bar carries `d` only once the visitor has chosen a moment (or the link had one).
let linkedTime = fromUrl.tMs !== undefined;
const urlSync = createUrlSync(() => orrerySearch(linkedTime ? st.tMs : null));

const renderer = createSceneRenderer(canvas, readSceneTheme(), earthTextureUrl, () => {
  // The Earth's map has loaded: draw again; tests wait for this mark.
  renderer?.render(st);
  fig.dataset.ready = "true";
});
if (!renderer) {
  // No WebGL: a short explanation instead of an empty figure (task 0025).
  canvas.hidden = true;
  byId("scaleBadge", HTMLParagraphElement).hidden = true;
  byId("readout", HTMLElement).hidden = true;
  byId("timeControls", HTMLDivElement).hidden = true;
  byId("noWebgl", HTMLParagraphElement).hidden = false;
} else {
  const draw = (): void => {
    renderer.render(st);
    controls.show(st);
  };
  const loop = startLoop(
    canvas,
    () => st.playing,
    (dtMs) => {
      const wasPlaying = st.playing;
      st = advance(st, dtMs);
      draw();
      // Time stopped at the end of the model's range: the link keeps that moment.
      if (wasPlaying && !st.playing) {
        linkedTime = true;
        urlSync.schedule();
      }
    },
  );
  const controls = wireControls({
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
      loop.wake();
    },
  });
  new ResizeObserver(() => {
    renderer.resize();
    draw();
  }).observe(canvas);
  draw();
}
