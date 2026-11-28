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
    "The Earth turns at the same speed all year round. What changes is the angle at which the Sun’s daily path crosses the horizon. Turn the Earth along its orbit below and watch how the crossing changes.",

  sphereHeading: "Celestial sphere",
  sphereHint: "drag to rotate · arcs projected",
  skyAxis: "CELESTIAL AXIS",
  insetTitle: "ANGLE γ CLOSE-UP · TRUE SHAPE",

  controlsHeading: "Orbital position & location",
  orbitAria: "Earth’s orbit around the Sun — drag to change the season",
  orbitDeclination: "Declination δ = {deg}°",
  marchEquinox: "March equinox",
  juneSolstice: "June solstice",
  septemberEquinox: "September equinox",
  decemberSolstice: "December solstice",
  latLabel: "Latitude φ",
  latValue: "{lat}° N",
  placeEquator: "Equator",
  placeNewYork: "New York",
  placeCologne: "Cologne",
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

  tiltHeading: "Where the tilt comes from",
  tiltText1:
    "The Earth’s axis is tilted by <strong>ε = 23.44°</strong> to the plane of its orbit – ε is called the axial tilt – and keeps its direction in space as the Earth goes round the Sun. As a result, the point where the Sun stands directly overhead at noon moves between the tropics over the year. In the sky this is measured by the Sun’s <strong>declination δ</strong>: its angle north (positive) or south of the celestial equator, the Earth’s equator projected onto the sky. It follows that <strong>sin δ = sin ε · sin λ</strong>, where λ is the orbital longitude: the angle the Earth has travelled along its orbit since the March equinox (drag it in the orbit figure above, where it is shown as λ).",
  tiltText2:
    "In the sky, δ shifts the daily path north or south, parallel to itself. The path remains a circle around the celestial axis — but it meets the horizon at a different place, and therefore at a different angle.",
  angleHeading: "The crossing angle",
  angleText1:
    "The <strong>crossing angle γ</strong> is the angle between the daily path and the horizon at the sunset point; the close-up in the celestial sphere shows it enlarged. At the equinox the path is at its steepest: exactly <strong>90° − φ</strong>, where φ is the latitude (slider above). Towards the solstices the sunset point slides to the north-west or south-west, and the angle becomes flatter. Where the sunset point lies is given by <strong>A</strong>: the angle along the horizon from the north point, through west, to the sunset point – exactly 90° at the equinox. (The sunset azimuth above is counted from north through east and equals 360° − A.) So:",
  angleText2:
    "Only the vertical part of the motion along the path takes the Sun below the horizon. The rest pushes it sideways along the horizon — time spent without losing height.",
  minutesHeading: "From angle to minutes",
  minutesText1:
    "The Sun’s disc measures about <strong>32′ = 0.533°</strong> (32 minutes of arc). A sunset lasts as long as the Sun needs to lose exactly this much height. Here h is the Sun’s height, its angle above the horizon, and t is time; dh/dt says by how many degrees per hour the height falls (the row ‘Rate of descent dh/dt’ above). The Earth turns by 15° per hour, written 15°/h:",
  minutesText2:
    "At the equator (φ = 0), cos φ = 1 drops out — the path there is always nearly vertical, and sunsets are short all year round. Beyond the polar circle, sin γ approaches zero: the Sun skims along the horizon instead of cutting through it.",
  footer:
    "All values are purely geometric, for the centre of the solar disc on a spherical Earth without an atmosphere. In practice a sunset lasts a little longer: refraction near the horizon lifts the image of the Sun by a good 0.5° and stretches the disc vertically. The eccentricity of the orbit and the observer’s height also play a part — but they do not change the order of magnitude.",
} satisfies SunsetCatalog;
