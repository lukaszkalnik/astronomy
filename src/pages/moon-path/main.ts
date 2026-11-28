/** Entry point of the moon path page ("Mondbahn", index.html). */

import "./style.css";
import { moonPathLoaders } from "../../i18n/moonPath";
import { initPageI18n } from "../../i18n/page";
import { getElements } from "./elements";
import { fillPlaces, wireControls } from "./controls";
import { createState } from "./state";
import { update, type Layouts } from "./update";

const tx = await initPageI18n("moonPath", moonPathLoaders);
const el = getElements();
const st = createState(Date.now());
const layouts: Layouts = { year: null, cycle: null };
const render = (): void => update(el, st, layouts, tx);

fillPlaces(el.place, tx);
wireControls(el, st, layouts, render, () => Date.now(), tx);
const ro = new ResizeObserver(() => render());
ro.observe(el.skyFig);
ro.observe(el.yearFig);
ro.observe(el.cycFig);
render();
