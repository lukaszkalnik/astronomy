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
    "The Sun, the Earth and the Moon stand here where they really are at the chosen moment. Let time run: the Earth turns, the Moon circles the Earth, and both travel around the Sun. Zoom all the way down to the Earth and watch the Sun and the Moon cross the sky above your place.",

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
  viewHintZoom:
    "Mouse wheel or two fingers: zoom – close to the Earth, it goes on down to the ground",
  viewHintKeys:
    "Keyboard, once the picture is selected: arrow keys turn (on the Earth: look around), + and − zoom",
  viewHintPresets:
    "Buttons at the bottom of the picture: the whole system, the Earth close up, or standing on the Earth at your place",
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
  statusText:
    "This explainer is being built. Next up: explanations and labels for what the model shows.",

  // Surface view (task 0029)
  viewSurface: "Stand on the Earth",
  enlargeSky: "Enlarge the Sun and Moon",
  viewHintSurface:
    "On the Earth: drag to look around, zoom to see more or less of the sky; zoom out further to rise back into space.",
  viewAriaDescent: "on the way down to the observer’s place, {place}.",
  viewAriaSurface:
    "seen from the ground in {place}, looking {direction}, {sky}: Sun {sun}; Moon {moon}.",
  dirN: "north",
  dirNE: "north-east",
  dirE: "east",
  dirSE: "south-east",
  dirS: "south",
  dirSW: "south-west",
  dirW: "west",
  dirNW: "north-west",
  skyDay: "in daylight",
  skyTwilight: "in twilight",
  skyNight: "at night",
  scaleSkyEnlarged: "Not to scale – Sun and Moon enlarged ×{factor}",
  readoutSun: "Sun",
  readoutMoon: "Moon",
  bodyAbove: "{alt} above the horizon, azimuth {az} ({dir})",
  bodyBelow: "{alt} below the horizon, azimuth {az} ({dir})",
  placeLabel: "Observer’s place",
  placeCustom: "Other place",
  placeHint:
    "The place sets the view from the ground and the Sun and Moon positions. It is stored in your browser and also used on the Moon path page.",
  termsHeading: "What the angles mean",
  termAltitude: "Height",
  termAltitudeDef:
    "The angle between the Sun or Moon and the horizon: 0° is on the horizon, 90° straight above you. Below the horizon it cannot be seen from your place.",
  termAzimuth: "Azimuth",
  termAzimuthDef:
    "The compass direction, counted clockwise from north: north 0°, east 90°, south 180°, west 270°.",
  refractionNote:
    "The Sun and the Moon are shown at their geometric position, without the bending of light in the air (refraction): close to the horizon they really appear about half a degree higher.",
  legendObserver: "Red dot on the Earth: your place",
  legendHorizon: "On the Earth: the horizon with the compass directions",
  legendGrid: "On the Earth: lines at 30° and 60° height",
} satisfies OrreryCatalog;
