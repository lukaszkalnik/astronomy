/** Entry point of the sunset page ("Sonnenuntergang", sunset.html). */

import "./style.css";
import { initPageI18n } from "../../i18n/page";
import { sunsetLoaders } from "../../i18n/sunset";
import { startAnimation } from "./animation";
import { wireControls } from "./controls";
import { getElements } from "./elements";
import { createState } from "./state";
import { readTheme } from "./theme";
import { update } from "./update";

const tx = await initPageI18n("sunset", sunsetLoaders);
const el = getElements();
const theme = readTheme();
const st = createState(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const render = (): void => update(el, st, theme, tx);

wireControls(el, st, theme, tx, render);
// Canvas text uses IBM Plex Mono: redraw once the web fonts are ready.
void document.fonts.ready.then(render);

render();
startAnimation(el, st, theme, tx);
