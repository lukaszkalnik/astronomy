import type { MoonPathCatalog } from "./index.ts";

/** Moon path page – English (British spelling; US variants in en-US.ts). */
export default {
  title: "The Moon’s path across the sky",
  description:
    "How high do the Sun and the Moon stand today, over a year and over the 18.6-year cycle? An interactive view of the sky for your location.",

  heading: "How high is the Moon today?",
  lede: "The Moon follows almost the same path across the sky as the Sun – only in a month instead of a year. That is why the full moon climbs high in winter and stays low in summer. Set a date and a time and see for yourself.",

  skyAriaNow: "{sky} — {when}: Moon {moon}, Sun {sun}.",
  phaseAriaNow: "Moon phase: {phase}",
  skyAria:
    "Sky from north through south and back to north, with the daily paths of the Sun and the Moon",
  skyMoonAlt: "Moon {deg}",
  skyMoonBelow: "Moon below the horizon",
  skyWindowFrom: "from {when}",
  skyWindowTo: "until {when}",
  weekdayTime: "{weekday} {time}",

  dateLabel: "Date",
  placeLabel: "Place",
  timeLabel: "Time",
  dayOfYearLabel: "Day of the year",
  prevFull: "‹ Full moon",
  nextFull: "Full moon ›",
  minusDay: "−1 day",
  plusDay: "+1 day",
  play: "Play days",
  stop: "Stop",
  now: "Now",
  latLabel: "Latitude:",
  latNorth: "{lat}° north",
  latSouth: "{lat}° south",
  customLatitude: "Custom latitude",
  when: "{date}, {time}",

  placeCologne: "Cologne",
  placeGliwice: "Gliwice",
  placeNorthCape: "North Cape",
  placeRome: "Rome",
  placeCairo: "Cairo",
  placeQuito: "Equator (Quito)",
  placeSydney: "Sydney",

  phaseAria: "Moon phase",
  moonMaxCaption: "The Moon’s highest point on this day",
  moonMaxAt: "at {time}",
  moonNeverRises: "The Moon does not rise on this day",
  moonNowLabel: "Moon now",
  phaseLabel: "Phase",
  sunNoonLabel: "Sun at noon",
  sunNowLabel: "Sun now",
  nextFullLabel: "Next full moon",
  altitudeUp: "{deg} high",
  belowHorizon: "below the horizon",
  phaseWithPercent: "{phase}, {percent}",

  phaseNew: "New moon",
  phaseWaxingCrescent: "Waxing crescent",
  phaseFirstQuarter: "First quarter",
  phaseWaxingGibbous: "Waxing gibbous",
  phaseFull: "Full moon",
  phaseWaningGibbous: "Waning gibbous",
  phaseLastQuarter: "Last quarter",
  phaseWaningCrescent: "Waning crescent",

  tipFullMoons:
    "Step through the year with ‘Full moon ›’: in December it stands high, in June it stays low over the south.",
  tipPlay: "‘Play days’ shows how the Moon moves from high to low and back again over four weeks.",
  tipNorthCape: "Choose North Cape: there the summer full moon sometimes does not rise at all.",

  yearHeading: "A year of the Moon in one picture",
  yearText:
    "Each dot is the Moon’s highest point on one day; the brighter the dot, the fuller the Moon. The large circles are the full moons. They always lie opposite the Sun’s line: high when the Sun is low.",
  legendMoonDailyMax: "Moon, highest point of the day",
  legendFullMoon: "Full moon",
  legendSunNoon: "Sun at noon",
  yearAria: "Highest point of the Moon and the Sun over the year",
  yearTip: "Tip: tap the picture to jump to that day.",

  cycleHeading: "The 18.6-year rhythm",
  legendMoonRange: "Moon: highest and lowest in the month",
  legendSunSeasons: "Sun: summer and winter",
  cycleAria: "Range of the Moon’s altitude from 2015 to 2040",
  majorStandstill: "major lunar standstill {year}",
  majorStandstillShort: "major {year}",
  minorStandstill: "minor lunar standstill {year}",
  minorStandstillShort: "minor {year}",
  accuracyNote:
    "Calculated with simplified orbital formulas, accurate to about half a degree, without the bending of light by the atmosphere near the horizon. Times are in your device’s time zone.",
  // Structured explanations (task 0035)
  readHeading: "How to read the sky figure",
  readAltTerm: "Height",
  readAltDef:
    "The angle between the Moon or the Sun and the horizon: 0° is on the horizon, 90° straight overhead. The guide lines at 30° and 60° help you read it off.",
  readDotsTerm: "Dots on the Moon’s line",
  readDotsDef:
    "Where the Moon stands at each full hour, from 12 hours ago to 12 hours ahead. At midnight the day of the week is added.",
  readSeamTerm: "Dashed vertical line",
  readSeamDef:
    "Here the start and the end of this time window meet. The Moon’s line breaks there because the Moon has moved higher or lower in the meantime.",
  readSunTerm: "Dashed orange curve",
  readSunDef: "The Sun’s path on this day.",
  cycleText:
    "The Moon’s orbit around the Earth is tilted by a little over 5° to the Earth’s orbit around the Sun, and this tilt slowly turns round once every 18.6 years. Sometimes it adds to the Moon’s monthly rise and fall, sometimes it takes away from it. That is why the gap between the highest and the lowest Moon is sometimes huge and sometimes small.",
  termMajorStandstill: "Major lunar standstill",
  defMajorStandstill:
    "The time when the gap between the highest and the lowest Moon is largest (marked in the figure). The Moon then climbs higher and sinks lower than the Sun ever does.",
  termMinorStandstill: "Minor lunar standstill",
  defMinorStandstill: "The time when this gap is smallest.",
} satisfies MoonPathCatalog;
