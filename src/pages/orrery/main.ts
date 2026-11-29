/** Entry point of the 3D model page (orrery.html, epic tasks 0025–0030). */

import "./style.css";
import { byId } from "../../i18n/dom";
import { orreryLoaders } from "../../i18n/orrery";
import { initPageI18n } from "../../i18n/page";
import type { Text } from "./i18n";
import { startLoop } from "./loop";
import { createSceneRenderer } from "./render/renderer";
import { readSceneTheme } from "./render/theme";
import { advance, createState } from "./state";

const tx: Text = await initPageI18n("orrery", orreryLoaders);
const canvas = byId("scene", HTMLCanvasElement);
const spin = byId("spin", HTMLButtonElement);
let st = createState(Date.now(), window.matchMedia("(prefers-reduced-motion: reduce)").matches);

const renderer = createSceneRenderer(canvas, readSceneTheme());
if (!renderer) {
  // No WebGL: a short explanation instead of an empty figure (task 0025).
  canvas.hidden = true;
  spin.hidden = true;
  byId("noWebgl", HTMLParagraphElement).hidden = false;
} else {
  const showPlaying = (): void => {
    spin.textContent = tx.t(st.playing ? "spinPause" : "spinPlay");
    spin.setAttribute("aria-pressed", String(st.playing));
    canvas.setAttribute("aria-label", tx.t(st.playing ? "sceneAriaSpinning" : "sceneAriaPaused"));
  };
  const loop = startLoop(
    canvas,
    () => st.playing,
    (dtMs) => {
      st = advance(st, dtMs);
      renderer.render(st);
    },
  );
  spin.addEventListener("click", () => {
    st = { ...st, playing: !st.playing };
    showPlaying();
    loop.wake();
  });
  new ResizeObserver(() => {
    renderer.resize();
    renderer.render(st);
  }).observe(canvas);
  showPlaying();
  renderer.render(st);
}
