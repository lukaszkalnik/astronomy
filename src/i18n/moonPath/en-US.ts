import type { MoonPathCatalog } from "./index.ts";

/** US English: only the messages that differ from British English (en.ts). */
export default {
  tipFullMoons:
    "Step through the year with “Full moon ›”: in December it stands high, in June it stays low over the south.",
  tipPlay: "“Play days” shows how the Moon moves from high to low and back again over four weeks.",
  // Structured explanations (task 0035)
  cycleText:
    "The Moon’s orbit around the Earth is tilted by a little over 5° to the Earth’s orbit around the Sun, and this tilt slowly turns around once every 18.6 years. Sometimes it adds to the Moon’s monthly rise and fall, sometimes it takes away from it. That is why the gap between the highest and the lowest Moon is sometimes huge and sometimes small.",
} satisfies Partial<MoonPathCatalog>;
