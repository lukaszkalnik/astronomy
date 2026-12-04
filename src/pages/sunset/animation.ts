/**
 * Animation loop: runs the sunset race. The slope figure has no animation of
 * its own (task 0049): it is redrawn only when the state changes.
 * Uses requestAnimationFrame, so it pauses by itself while the tab is hidden;
 * a long gap counts as at most one 50 ms step.
 */

import type { Elements } from "./elements";
import type { Text } from "./i18n";
import { drawHorizon } from "./render/horizon";
import { raceMaxMin, sceneOf } from "./scene";
import type { SunsetState } from "./state";
import type { Theme } from "./theme";

/** Longest frame step in seconds (after a hidden tab or a stall). */
const MAX_STEP_S = 0.05;
/** Race time in minutes per second of animation. */
const RACE_MIN_PER_S = 0.9;
/** Pause after the last sun has set before the race restarts, minutes. */
const RACE_RESTART_AFTER_MIN = 1.4;

export function startAnimation(el: Elements, st: SunsetState, c: Theme, tx: Text): void {
  let last = performance.now();
  const frame = (now: number): void => {
    const dt = Math.min((now - last) / 1000, MAX_STEP_S);
    last = now;
    const scene = sceneOf(st);
    if (st.playing) {
      st.raceMin += dt * RACE_MIN_PER_S;
      if (st.raceMin > raceMaxMin(scene) + RACE_RESTART_AFTER_MIN) st.raceMin = 0;
    }
    const maxMin = drawHorizon(el.horizon, st.raceMin, scene, c, tx);
    el.clock.textContent = tx.t("minutes", {
      value: tx.fmt.decimal(Math.min(st.raceMin, maxMin), 2),
    });
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
