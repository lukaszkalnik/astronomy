import type { MoonPathCatalog } from "./index.ts";

/** US English: only the messages that differ from British English (en.ts). */
export default {
  tipFullMoons:
    "Step through the year with “Full moon ›”: in December it stands high, in June it stays low over the south.",
  tipPlay: "“Play days” shows how the Moon moves from high to low and back again over four weeks.",
  cycleText:
    "The Moon’s orbit around the Earth is tilted by a little over 5° to the Earth’s orbit around the Sun, and this tilt slowly turns around once every 18.6 years. Sometimes it adds to the Moon’s monthly rise and fall, sometimes it takes away from it. That is why the gap between the highest and the lowest Moon is sometimes huge and sometimes small. For each month, the lines show how high the Moon climbs on its highest and on its lowest day, with the Sun dashed for comparison. The major lunar standstill (marked in the figure) is when this range is largest: the Moon then climbs higher and sinks lower than the Sun ever does. At the minor lunar standstill the range is smallest.",
} satisfies Partial<MoonPathCatalog>;
