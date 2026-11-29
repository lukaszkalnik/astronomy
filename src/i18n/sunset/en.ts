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

  sphereHeading: "Celestial sphere",
  sphereNotesHeading: "The celestial sphere explained",
  sphereHint: "drag or use arrow keys to rotate · arcs projected",
  skyAxis: "CELESTIAL AXIS",
  insetTitle: "ANGLE γ CLOSE-UP · TRUE SHAPE",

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
  angleHeading: "The crossing angle",
  angleText2:
    "Only the vertical part of the motion along the path takes the Sun below the horizon. The rest pushes it sideways along the horizon — time spent without losing height.",
  minutesHeading: "From angle to minutes",
  minutesText2:
    "At the equator (φ = 0), cos φ = 1 – the path there is always nearly vertical, and sunsets are short all year round. Near the polar circles (see the Earth picture above), sin γ approaches zero: the Sun skims along the horizon instead of cutting through it.",
  skyEquator: "CELESTIAL EQUATOR",
  skySelectedDay: "SELECTED DAY",
  skyHorizon: "HORIZON",
  earthFigAria:
    "The Earth at the June solstice, seen from the side: the axis is tilted by ε = 23.44° towards the Sun, and sunlight strikes the Tropic of Cancer vertically.",
  earthFigSunlight: "Sunlight",
  earthFigAxis: "Earth’s axis",
  earthFigPolarCircle: "Arctic Circle 66.56° N",
  earthFigTropicNorth: "Tropic of Cancer 23.44° N",
  earthFigEquator: "Equator 0°",
  earthFigTropicSouth: "Tropic of Capricorn 23.44° S",
  earthFigPolarCircleSouth: "Antarctic Circle 66.56° S",
  earthFigCaption:
    "The Earth around 21 June, seen from the side; the right half is in night. Because the axis is tilted by ε, the Sun stands directly overhead at noon on the Tropic of Cancer, and around 21 December on the Tropic of Capricorn. That is why the tropics lie at 23.44° latitude. North of the Arctic Circle (66.56° = 90° − 23.44°) the Sun does not set at all on this day.",

  // Zoom from the Earth in space (task 0031)
  skyAriaNow: "{sky} Shown: latitude φ = {lat}, declination δ = {deg}°.",
  horizonAria:
    "Horizon view: two suns start setting at the same moment. At the equinox the sunset lasts {eq} min, on the selected day {sel} min.",
  horizonAriaNoSunset:
    "Horizon view: at the equinox the sunset lasts {eq} min; on the selected day there is no sunset.",
  skyAria:
    "Celestial sphere around you, the observer, with the Sun’s daily paths. Drag or use the arrow keys to turn the view; the zoom slider below zooms out to the whole Earth in space.",
  zoomLabel: "Zoom",
  zoomEarth: "Earth in space",
  zoomSky: "Your sky",
  earthAxis: "EARTH’S AXIS",
  earthEquator: "EQUATOR",
  earthYou: "YOU",
  earthNight: "NIGHT",
  earthSunlight: "SUNLIGHT",
  earthSphereNote: "CELESTIAL SPHERE (SCHEMATIC)",
  // Look at the sunset point (task 0032)
  faceSet: "Face the sunset point",
  skyTangentPlane: "TANGENT PLANE",
  skyOnScreen: "ON SCREEN {angle}°",
  skyOnScreenTrue: "ON SCREEN {angle}° = γ",
  // Rotation and frame of reference (task 0033)
  spinPause: "Pause rotation",
  spinPlay: "Resume rotation",
  frameLabel: "Fixed in the picture:",
  frameEarth: "Earth",
  frameSun: "Sun",
  // Structured explanations (task 0035)
  proseHeading: "The maths behind it",
  tiltText1:
    "The Earth’s axis is tilted against the plane of its orbit and keeps its direction in space as the Earth goes round the Sun. As a result, the point where the Sun stands directly overhead at noon moves back and forth between the tropics over the year.",
  termTilt: "Axial tilt ε",
  defTilt:
    "The angle by which the Earth’s axis leans away from the perpendicular to the plane of its orbit: 23.44°.",
  termDeclination: "Declination δ",
  defDeclination: "The Sun’s angle north (positive) or south (negative) of the celestial equator.",
  termOrbitLon: "Orbital longitude λ",
  defOrbitLon:
    "The angle the Earth has travelled along its orbit since the March equinox (drag it in the orbit figure above).",
  formulaIntro: "This gives:",
  tiltText2: "In the sky, δ shifts the daily path north or south, parallel to itself:",
  tiltEquinoxItem:
    "<strong>Equinoxes</strong> (around 20 March and 23 September): δ = 0, and day and night are equally long everywhere. The matching points of the Earth’s orbit are called the March and September equinox points.",
  tiltSolsticeItem:
    "<strong>Solstices</strong> (around 21 June and 21 December): δ = ±23.44°, the longest and the shortest day.",
  tiltText3:
    "The path remains a circle around the celestial axis – but it meets the horizon at a different place, and therefore at a different angle.",
  angleText1:
    "The <strong>crossing angle γ</strong> is the angle between the daily path and the horizon at the sunset point; the close-up in the celestial sphere shows it enlarged. At the equinox the path is at its steepest, exactly 90° − φ. Towards the solstices the sunset point slides to the northwest or southwest, and the angle becomes flatter.",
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
  sphereLegendInset: "Box at the bottom right: the angle γ without distortion",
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
  termTangentPlane: "Tangent plane",
  defTangentPlane:
    "The plane that touches the celestial sphere at the sunset point; a pale square in the picture. The angle γ lies in it.",
  termFrame: "Frame of reference",
  defFrame: "Says from where a motion is described – that is, what stands still in the picture.",
  zoomHeading: "What does “Earth in space” show?",
  zoomText1:
    "Zoomed out, the small sphere sits on the Earth where you stand (mark “YOU”, at latitude φ). The celestial axis is parallel to the Earth’s axis, and the celestial equator parallel to the plane of the Earth’s equator. That is why the celestial axis stands exactly φ above your horizon.",
  zoomText2:
    "Light and shadow are those of the selected day. As soon as your place reaches the night side, the Sun sets for you.",
  faceHeading: "Why does the angle look distorted?",
  faceText1:
    "The crossing angle γ lies in the tangent plane. It appears as a pale square when you drag the sphere or press “Face the sunset point”. Seen at a slant, the square turns into a skewed four-sided shape, and every angle in it looks larger or smaller than γ (the “ON SCREEN” value next to the arc).",
  faceText2:
    "The “Face the sunset point” button turns the view until you look from the centre of the sphere straight at the sunset point – just as you do when you stand and watch the Sun go down. Then the square is a square again, and the angle on screen is exactly γ.",
  faceText3:
    "The race below shows this same view, which is why its paths cross the horizon at the true angle γ. (There the pink sun is mirrored to run to the left, to keep the two apart.)",
  frameHeading: "What stands still?",
  frameEarthItem:
    "<strong>Fixed in the picture: Earth</strong> – the Earth stands still, and the sunlight goes round it once a day. This is how we experience it on the ground.",
  frameSunItem:
    "<strong>Fixed in the picture: Sun</strong> – the sunlight always comes in from the left, and the Earth turns once a day about its axis, which leans towards the Sun or away from it depending on the season. Your place rides along on its circle of latitude, with its horizon and small celestial sphere. Dragging up or down tilts the picture about the direction of the sun’s rays.",
  frameText:
    "Both describe the same motion, only from a different standpoint. The choice applies to the zoomed-out view; “Your sky” always shows the view from where you stand.",
  spinText:
    "“Pause rotation” stops the daily turning in this figure; the race below has its own button.",
} satisfies SunsetCatalog;
