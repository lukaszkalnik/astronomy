import type { SunsetCatalog } from "./index.ts";

/** Sunset page – English (British spelling; US variants in en-US.ts). */
export default {
  title: "The tilt of the Sun’s daily path — why some sunsets last longer than others",
  ogTitle: "Why do some sunsets last longer than others?",
  description:
    "Why the Sun sets faster or slower depending on the season and the latitude – explained interactively with the Earth’s orbit, the celestial sphere and a view of the horizon.",

  eyebrow: "Orbital mechanics · Daily path · Horizon crossing",
  heading: "The Sun does not slow down — <em>its path gets flatter</em>",
  standfirst:
    "The Earth turns at the same speed all year round. What changes is the angle at which the Sun’s daily path – the arc it traces across the sky in one day – crosses the horizon. Turn the Earth along its orbit below and watch how the crossing changes.",

  sphereHeading: "One slope, two paths",
  sphereNotesHeading: "What the picture shows",
  sphereHint: "slider or drag sideways",
  skyAxis: "CELESTIAL AXIS",
  controlsHeading: "Orbital position & location",
  orbitAria: "Earth’s orbit around the Sun — drag or use the arrow keys to change the season",
  orbitValue: "{date}, orbital longitude λ = {lam}°, declination δ = {deg}°",
  orbitDeclination: "Declination δ = {deg}°",
  marchEquinox: "March equinox",
  juneSolstice: "June solstice",
  septemberEquinox: "September equinox",
  decemberSolstice: "December solstice",
  latLabel: "Latitude φ",
  latValue: "{lat}° N",
  placeEquator: "Equator",
  placeNewYork: "New York",
  placeStockholm: "Stockholm",
  placeTromso: "Tromsø",

  readoutHeading: "Sunset at the horizon",
  rowEquinox: "Equinox · δ = 0°",
  rowSelected: "selected",
  rowGamma: "Path angle γ (selected)",
  rowRate: "Rate of descent dh/dt",
  rowAzimuth: "Sunset azimuth",
  unitMinutes: "min",
  unitDegPerHour: "°/h",
  unitAzimuth: "° (from N)",
  minutes: "{value} min",
  factorLonger: "longer than at the equinox",
  factorSame: "the same — the path is at its steepest here",
  factorNone: "no sunset in this configuration",
  warnMidnightSun:
    "Midnight sun: at this latitude and declination the Sun stays above the horizon — there is no sunset.",
  warnPolarNight:
    "Polar night: at this latitude and declination the Sun does not rise above the horizon.",

  raceHeading: "Horizon view — the race of the two suns",
  horizonScale: "Image width ≈ {fov}° at the horizon · solar disc {disc}°",
  legendEquinoxPath: "Path at the equinox",
  legendSelectedPath: "Selected path",
  legendStart: "Both suns start at the moment their upper edge touches the horizon.",
  pause: "Pause",
  play: "Play",
  again: "Restart",

  skyEquator: "CELESTIAL EQUATOR",
  skySelectedDay: "SELECTED DAY",
  skyHorizon: "HORIZON",
  skyAriaNow: "{sky} View: {stage}. Latitude φ = {lat}, declination δ = {deg}°.",
  horizonAria:
    "Horizon view: two suns start setting at the same moment. At the equinox the sunset lasts {eq} min, on the selected day {sel} min.",
  horizonAriaNoSunset:
    "Horizon view: at the equinox the sunset lasts {eq} min; on the selected day there is no sunset.",
  skyAria:
    "Celestial sphere around you with the Sun’s daily path at the equinox and on the chosen day, with arrows at the sunset point. The camera slider below leads from the side view to your own view.",
  // Structured explanations (task 0035)
  termTilt: "Axial tilt ε",
  defTilt:
    "The angle by which the Earth’s axis leans away from the perpendicular to the plane of its orbit: 23.44°.",
  termDeclination: "Declination δ",
  defDeclination: "The Sun’s angle north (positive) or south (negative) of the celestial equator.",
  termOrbitLon: "Orbital longitude λ",
  defOrbitLon:
    "The angle the Earth has travelled along its orbit since the March equinox (drag it in the orbit figure above).",
  termLatitude: "Latitude φ",
  defLatitude: "How far north of the equator you stand (slider above).",
  termSetAngle: "Angle A",
  defSetAngle:
    "Where the sunset point lies, counted along the horizon from the north point through west – exactly 90° at the equinox. The sunset azimuth above is counted from north through east instead and equals 360° − A.",
  minutesText1:
    "The Sun’s disc measures about <strong>32′ = 0.533°</strong> (32 minutes of arc). A sunset lasts as long as the Sun needs to lose exactly this much height.",
  termHeight: "Height h",
  defHeight: "The Sun’s angle above the horizon; t is time.",
  termRate: "Rate of descent dh/dt",
  defRate: "By how many degrees per hour the height falls (the row “Rate of descent dh/dt” above).",
  termTurn: "15°/h",
  defTurn: "How fast the Earth turns: 15° per hour.",
  accuracyHeading: "How accurate is this?",
  accuracyText:
    "All values are purely geometric: for the centre of the solar disc, on a spherical Earth without an atmosphere. In practice a sunset lasts a little longer, because of:",
  accuracyRefraction:
    "<strong>Refraction</strong>, the bending of light in the air: it lifts the image of the Sun near the horizon by a good 0.5° and stretches the disc vertically.",
  accuracyEccentricity:
    "<strong>The eccentricity of the orbit</strong>: the Earth’s orbit is not an exact circle but a slight ellipse.",
  accuracyObserver: "<strong>The observer’s height</strong> above the ground or the sea.",
  accuracyTail: "These effects do not change the order of magnitude, though.",
  sphereLegendEquinox: "Daily path at the equinox, on the celestial equator",
  sphereLegendSelected: "Daily path on the selected day",
  termsHeading: "Terms in the picture",
  termSphere: "Celestial sphere",
  defSphere:
    "The imaginary sphere around you on which we see the Sun and the stars. It is infinitely far away and the same for every place on Earth – the picture draws it far too small.",
  termHorizon: "Horizon",
  defHorizon: "The flat disc in the middle: the plane that touches the Earth where you stand.",
  termAxis: "Celestial axis",
  defAxis:
    "The Earth’s axis extended into the sky. The whole sky seems to turn around it once a day.",
  termCelestialEquator: "Celestial equator",
  defCelestialEquator: "The Earth’s equator extended into the sky.",
  termDailyPath: "Daily path",
  defDailyPath:
    "The circle the Sun draws around the celestial axis in one day. Where it crosses the horizon, the Sun sets.",
  termGamma: "Crossing angle γ",
  defGamma: "The angle at which the daily path crosses the horizon at the sunset point.",
  // One slope, two paths (task 0049)
  skySlope: "SLOPE 90° − φ = {deg}°",
  skyGamma: "γ = {deg}°",
  skyMidnightSun: "MIDNIGHT SUN: NO SUNSET ON THE CHOSEN DAY",
  skyPolarNight: "POLAR NIGHT: NO SUNRISE ON THE CHOSEN DAY",
  viewLabel: "Camera",
  viewFrom: "Side",
  viewTo: "Your view",
  viewSide: "Side view along the east–west line",
  viewFly: "Flying in to you at the centre",
  viewObserver: "Your view of the sunset, with windows",
  skyCaption:
    "Seen from the side, both daily paths have the same slope: 90° − φ, where φ is your latitude. At the equinox the Sun runs straight down the fall line where it meets the horizon. On other days it crosses the horizon further north or south, at a slant to the fall line – like a road running across a hillside – and so at a flatter angle.",
  legendDown: "Downhill arrow: loses height",
  legendSide: "Sideways arrow: stays at the same height",
  legendWindow: "Window with the line of sight and the Sun’s trace",
  curiousHeading: "For the curious: the formulas",
  curiousIntro: "The numbers in the readout come from three formulas. Their symbols mean:",
  curiousDecl: "The Sun’s declination on the chosen day:",
  curiousGamma: "The crossing angle at the sunset point:",
  curiousRate: "How fast the Sun’s height drops there:",
  termFallLine: "Fall line",
  defFallLine:
    "The steepest way down a sloping surface – the way water would run off. All daily paths lie in planes with the same slope and share the same fall line.",
  termWindow: "Window",
  defWindow:
    "An imaginary pane of glass between you and the sunset point. The line of sight from your eye to the Sun draws the path on it as you see it – with the true angle γ.",
  stagesHeading: "The three views",
  stageSideItem:
    "<strong>From the side</strong> you look along the east–west line. Each daily path is a circle around the celestial axis; from here both circles are lines with the same slope.",
  stageFlyItem:
    "<strong>Flying in:</strong> the camera moves to you at the centre. The planes of the daily paths show up as faint discs, their fall line dashed.",
  stageObserverItem:
    "<strong>Your view:</strong> standing behind yourself, you look through a window towards each sunset point. As the Sun runs down, the line of sight draws its path on the glass, meeting the horizon at the angle γ.",
  whyHeading: "So why does the sunset take longer?",
  whyText:
    "The Earth always turns at the same speed, so the Sun moves steadily along its circle. At the equinox, all of that motion at the horizon goes downhill. On other days part of it goes sideways: that takes time without the Sun losing height. So its disc needs longer to disappear completely below the horizon.",
  seasonText: "Why the daily path moves north and south over the year is shown by the",
  seasonLink: "3D model of the Sun, Earth and Moon.",
} satisfies SunsetCatalog;
