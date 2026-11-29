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
const render = (): void => update(el, st, theme, tx);
// The address bar follows the user's changes (task 0010).
const search = (): string => sunsetSearch(st);
const urlSync = createUrlSync(search);
const changed = (): void => {
  render();
  urlSync.schedule();
};

wireControls(el, st, theme, tx, changed);
wireShareLink(el.share, el.shareStatus, search, {
  copied: tx.t("linkCopied"),
  failed: tx.t("linkCopyFailed"),
});
window.addEventListener("resize", render);
// Canvas text uses IBM Plex Mono: redraw once the web fonts are ready.
void document.fonts.ready.then(render);

render();
startAnimation(el, st, theme, tx);
