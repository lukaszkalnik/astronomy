/** Entry point of the moon path page ("Mondbahn", moon-path.html). */

import "./style.css";
import { moonPathLoaders } from "../../i18n/moonPath";
import { initPageI18n } from "../../i18n/page";
import { createUrlSync, wireShareLink } from "../shared/shareLink";
import { getElements } from "./elements";
import { fillPlaces, wireControls } from "./controls";
import { createState } from "./state";
import { update, type Layouts } from "./update";
import { moonPathSearch, parseMoonPathUrl } from "./url";

const tx = await initPageI18n("moonPath", moonPathLoaders);
const el = getElements();
const st = createState(Date.now(), parseMoonPathUrl(location.search));
const layouts: Layouts = { year: null, cycle: null };
const render = (): void => update(el, st, layouts, tx);
// The address bar follows user changes only (task 0010); the shared link always pins the moment.
const urlSync = createUrlSync(() => moonPathSearch({ ...st, tMs: st.timeInUrl ? st.tMs : null }));
const changed = (): void => {
  render();
  urlSync.schedule();
};

fillPlaces(el.place, tx);
wireControls(el, st, layouts, changed, () => Date.now(), tx);
wireShareLink(el.share, el.shareStatus, () => moonPathSearch(st), {
  copied: tx.t("linkCopied"),
  failed: tx.t("linkCopyFailed"),
});
const ro = new ResizeObserver(() => render());
ro.observe(el.skyFig);
ro.observe(el.yearFig);
ro.observe(el.cycFig);
render();
