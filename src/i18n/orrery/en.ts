import type { OrreryCatalog } from "./index.ts";

/** 3D model of Sun, Earth and Moon (orrery) – English (British spelling). */
export default {
  title: "Sun, Earth and Moon in 3D",
  ogTitle: "Sun, Earth and Moon as a 3D model",
  description:
    "A 3D model of the Sun, the Earth and the Moon at their real positions: let time run and watch the days, months and the year go by.",

  eyebrow: "3D model · work in progress",
  heading: "Sun, Earth and Moon in 3D",
  standfirst:
    "The Sun, the Earth and the Moon stand here where they really are at the chosen moment. Let time run: the Earth turns, the Moon circles the Earth, and both travel around the Sun.",

  figureHeading: "The Sun, the Earth and the Moon in space",
  sceneAria:
    "3D model on {when}, seen at an angle from above: the Sun in the middle, the Earth with its tilted axis on its orbit around the Sun, the Moon on its orbit around the Earth. Moon phase: {phase}. {scale} {motion}",
  sceneAriaPlaying: "Time is running.",
  sceneAriaPaused: "Time is paused.",
  scaleNotTrue:
    "Not to scale – enlarged: Sun ×{sun}, Earth and Moon ×{body}, Earth–Moon distance ×{distance}",
  scaleTrue: "To scale",
  noWebgl:
    "Your browser cannot show 3D graphics (WebGL) here. Hardware acceleration may be switched off – the model should appear in another browser or on another device.",

  legendHeading: "What the lines show",
  legendEarthOrbit: "The Earth’s orbit around the Sun (solid line)",
  legendMoonOrbit: "The Moon’s orbit around the Earth (dashed line)",
  legendAxis: "Earth’s axis: the line through the North and South Poles that the Earth turns about",

  readoutWhen: "Date and time",
  readoutPhase: "Moon phase",
  dateTime: "{date}, {time}",

  timeHeading: "Time",
  play: "Let time run",
  pause: "Pause time",
  speedLabel: "Speed",
  speedRealTime: "Real time",
  speedHour: "1 hour per second",
  speedDay: "1 day per second",
  speedWeek: "1 week per second",
  speedMonth: "30 days per second",
  dateLabel: "Date",
  timeLabel: "Time of day",
  now: "Now",
  timeZoneHint: "Date and time are in your device’s time zone.",

  phaseNew: "New moon",
  phaseWaxingCrescent: "Waxing crescent",
  phaseFirstQuarter: "First quarter",
  phaseWaxingGibbous: "Waxing gibbous",
  phaseFull: "Full moon",
  phaseWaningGibbous: "Waning gibbous",
  phaseLastQuarter: "Last quarter",
  phaseWaningCrescent: "Waning crescent",

  statusHeading: "What is still to come",
  statusText: "This explainer is being built. Next up:",
  statusCamera: "Turning, tilting and zooming with the mouse, a finger or the keyboard.",
  statusSurface: "The view into the sky from a place on the Earth.",
  statusExplain: "Explanations and labels for what the model shows.",
} satisfies OrreryCatalog;
