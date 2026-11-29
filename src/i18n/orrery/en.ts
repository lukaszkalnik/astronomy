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
  sceneAria: "3D model on {when}, {view} Moon phase: {phase}. {scale} {motion}",
  sceneAriaPlaying: "Time is running.",
  sceneAriaPaused: "Time is paused.",
  viewAriaSystem:
    "{side}: the Sun in the middle, the Earth with its tilted axis on its orbit around the Sun, the Moon on its orbit around the Earth.",
  viewAriaEarth:
    "{side}: the Earth with its tilted axis close up, the Moon on its orbit around the Earth.",
  sideAbove: "seen at an angle from above",
  sideBelow: "seen at an angle from below",
  sideEdge: "seen edge-on (in the plane of the Earth’s orbit)",
  scaleNotTrue:
    "Not to scale – enlarged: Sun ×{sun}, Earth and Moon ×{body}, Earth–Moon distance ×{distance}",
  scaleTrue: "To scale",
  noWebgl:
    "Your browser cannot show 3D graphics (WebGL) here. Hardware acceleration may be switched off – the model should appear in another browser or on another device.",

  legendHeading: "What the lines show",
  legendEarthOrbit: "The Earth’s orbit around the Sun (solid line)",
  legendMoonOrbit: "The Moon’s orbit around the Earth (dashed line)",
  legendAxis: "Earth’s axis: the line through the North and South Poles that the Earth turns about",

  viewHeading: "View",
  viewHelpHeading: "How to move the view",
  viewSystem: "Whole system",
  viewEarth: "Earth close up",
  viewHintDrag: "Drag (mouse or finger): turn and tilt the view",
  viewHintZoom: "Mouse wheel or two fingers: zoom",
  viewHintKeys: "Keyboard, once the picture is selected: arrow keys turn, + and − zoom",
  viewHintPresets:
    "Buttons at the bottom of the picture: back to the whole system, or close to the Earth",
  viewHintScale:
    "The closer you come to the Earth, the closer the sizes get to the true scale – the label at the top left of the picture shows how much they are enlarged.",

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
  statusSurface: "The view into the sky from a place on the Earth.",
  statusExplain: "Explanations and labels for what the model shows.",
} satisfies OrreryCatalog;
