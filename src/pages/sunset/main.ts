/** Entry point of the sunset page ("Sonnenuntergang", sunset.html). */

import "./style.css";
import { initPageI18n } from "../../i18n/page";
import { sunsetLoaders } from "../../i18n/sunset";
import { createUrlSync, wireShareLink } from "../shared/shareLink";
import { startAnimation } from "./animation";
import { wireControls } from "./controls";
import { getElements } from "./elements";
import { createState } from "./state";
import { readTheme } from "./theme";
import { update } from "./update";
import { parseSunsetUrl, sunsetSearch } from "./url";

const tx = await initPageI18n("sunset", sunsetLoaders);
const el = getElements();
const theme = readTheme();
const st = createState(
  window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  parseSunsetUrl(location.search),
);
el.lat.value = String(st.latDeg);
// Where the sky figure's labels were in the last frame (task 0052). Kept
// while the camera moves and while the latitude slider or the Earth is
// dragged (task 0054); any other change, and the end of such a drag, places
// them afresh, so a still state always shows the same spots, whatever was
// drawn before (task 0055).
const skyLabels = new Map<string, string>();
let labelScene = "";
let dragging = false;
const render = (): void => {
  const scene = `${String(st.latDeg)}|${String(st.eclLonDeg)}`;
  if (scene !== labelScene && !dragging) skyLabels.clear();
  labelScene = scene;
  update(el, st, theme, tx, skyLabels);
};
/** Redraw with the labels placed afresh (new size, new font metrics, end of a drag). */
const renderFresh = (): void => {
  skyLabels.clear();
  render();
};
for (const target of [el.lat, el.orbit]) {
  target.addEventListener("pointerdown", () => {
    dragging = true;
  });
}
const endDrag = (): void => {
  if (!dragging) return;
  dragging = false;
  renderFresh();
};
window.addEventListener("pointerup", endDrag);
window.addEventListener("pointercancel", endDrag);
// The address bar follows the user's changes (task 0010).
const search = (): string => sunsetSearch(st);
const urlSync = createUrlSync(search);
const changed = (): void => {
  render();
  urlSync.schedule();
};

wireControls(el, st, tx, changed);
wireShareLink(el.share, el.shareStatus, search, {
  copied: tx.t("linkCopied"),
  failed: tx.t("linkCopyFailed"),
});
// Old spots mean nothing in a new size or with other font metrics.
window.addEventListener("resize", renderFresh);
// Canvas text uses the web font Inter: redraw once the web fonts are ready,
// and again whenever a font face finishes loading later.
void document.fonts.ready.then(renderFresh);
document.fonts.addEventListener("loadingdone", renderFresh);

render();
startAnimation(el, st, theme, tx);
