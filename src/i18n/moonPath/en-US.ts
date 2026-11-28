import type { MoonPathCatalog } from "./index.ts";

/** US English: only the messages that differ from British English (en.ts). */
export default {
  tipFullMoons:
    "Step through the year with “Full moon ›”: in December it stands high, in June it stays low over the south.",
  tipPlay: "“Play days” shows how the Moon moves from high to low and back again over four weeks.",
  cycleText:
    "The Moon’s orbit is tilted slightly against the Sun’s path, and this tilt slowly turns around once every 18.6 years. Sometimes it adds to the Sun’s swing, sometimes it takes away from it. That is why the gap between the highest and the lowest Moon is sometimes huge and sometimes small. For each month, the lines show how high the Moon climbs at its highest and at its lowest, with the Sun dashed for comparison.",
} satisfies Partial<MoonPathCatalog>;
