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
    "In the sky, δ shifts the daily path north or south, parallel to itself. At the equinoxes (around 20 March and 23 September; the matching points of the Earth’s orbit are called the March and September equinox points) δ = 0, and day and night are equally long everywhere. At the solstices (around 21 June and 21 December) δ reaches ±23.44° – the longest and the shortest day. The path remains a circle around the celestial axis – but it meets the horizon at a different place, and therefore at a different angle.",
  angleHeading: "The crossing angle",
  angleText1:
    "The <strong>crossing angle γ</strong> is the angle between the daily path and the horizon at the sunset point; the close-up in the celestial sphere shows it enlarged. At the equinox the path is at its steepest: exactly <strong>90° − φ</strong>, where φ is the latitude (slider above). Towards the solstices the sunset point slides to the north-west or south-west, and the angle becomes flatter. Where the sunset point lies is given by <strong>A</strong>: the angle along the horizon from the north point, through west, to the sunset point – exactly 90° at the equinox. (The sunset azimuth above is counted from north through east and equals 360° − A.) So:",
  angleText2:
    "Only the vertical part of the motion along the path takes the Sun below the horizon. The rest pushes it sideways along the horizon — time spent without losing height.",
  minutesHeading: "From angle to minutes",
  minutesText1:
    "The Sun’s disc measures about <strong>32′ = 0.533°</strong> (32 minutes of arc). A sunset lasts as long as the Sun needs to lose exactly this much height. Here h is the Sun’s height, its angle above the horizon, and t is time; dh/dt says by how many degrees per hour the height falls (the row ‘Rate of descent dh/dt’ above). The Earth turns by 15° per hour, written 15°/h:",
  minutesText2:
    "At the equator (φ = 0), cos φ = 1 – the path there is always nearly vertical, and sunsets are short all year round. Near the polar circles (see the Earth picture above), sin γ approaches zero: the Sun skims along the horizon instead of cutting through it.",
  footer:
    "All values are purely geometric, for the centre of the solar disc on a spherical Earth without an atmosphere. In practice a sunset lasts a little longer: refraction – the bending of light in the air – lifts the image of the Sun near the horizon by a good 0.5° and stretches the disc vertically. The eccentricity of the orbit (the Earth’s orbit is not an exact circle but a slight ellipse) and the observer’s height also play a part – but they do not change the order of magnitude.",
  skyEquator: "CELESTIAL EQUATOR",
  skySelectedDay: "SELECTED DAY",
  skyHorizon: "HORIZON",
  sphereCaption:
    "The celestial sphere is the imaginary sphere around you on which we see the Sun and the stars; the flat disc in the middle is your horizon. The celestial axis is the Earth’s axis extended into the sky – the whole sky seems to turn around it once a day. Turquoise: the Sun’s daily path at the equinox. It lies exactly on the celestial equator, the Earth’s equator extended into the sky. Pink: the daily path on the selected day. The box at the bottom right shows the angle γ at which the path crosses the horizon, without distortion.",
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
  skyAria:
    "Celestial sphere around you, the observer, with the Sun’s daily paths. Drag to turn the view; the zoom slider below zooms out to the whole Earth in space.",
  zoomLabel: "Zoom",
  zoomEarth: "Earth in space",
  zoomSky: "Your sky",
  earthAxis: "EARTH’S AXIS",
  earthEquator: "EQUATOR",
  earthYou: "YOU",
  earthNight: "NIGHT",
  earthSunlight: "SUNLIGHT",
  earthSphereNote: "CELESTIAL SPHERE (SCHEMATIC)",
  zoomCaption:
    "Zoomed out (“Earth in space”): the small sphere sits on the Earth where you stand (mark “YOU”, at latitude φ). Your horizon is the plane that touches the Earth at that point. The celestial axis is parallel to the Earth’s axis, and the celestial equator parallel to the plane of the Earth’s equator – that is why the celestial axis stands exactly φ above your horizon. Light and shadow are those of the selected day. The picture turns with the Earth, so here the sunlight moves round the Earth: as soon as your place reaches the night side, the Sun sets for you. The celestial sphere is drawn far too small – in reality it is infinitely far away and the same for every place on Earth.",
  // Look at the sunset point (task 0032)
  faceSet: "Face the sunset point",
  skyTangentPlane: "TANGENT PLANE",
  skyOnScreen: "ON SCREEN {angle}°",
  skyOnScreenTrue: "ON SCREEN {angle}° = γ",
  faceCaption:
    "Why does the angle at the sunset point look different on the sphere than in the close-up? The crossing angle γ lies in the <strong>tangent plane</strong>: the plane that touches the celestial sphere at the sunset point. When you drag the sphere or press “Face the sunset point”, it appears as a pale square. Seen at a slant, the square turns into a skewed four-sided shape, and every angle in it looks distorted – larger or smaller than γ (the “ON SCREEN” value next to the arc). The button turns the view until you look from the centre of the sphere straight at the sunset point, just as you do when you stand and watch the Sun go down. Then the square is a square again, and the angle on screen is exactly γ. The race below shows this same view, which is why its paths cross the horizon at the true angle γ. (There the pink sun is mirrored to run to the left, to keep the two apart.)",
  // Rotation and frame of reference (task 0033)
  spinPause: "Pause rotation",
  spinPlay: "Resume rotation",
  frameLabel: "Fixed in the picture:",
  frameEarth: "Earth",
  frameSun: "Sun",
  frameCaption:
    "What stands still? A <strong>frame of reference</strong> says from where a motion is described. With “Fixed in the picture: Earth” (as described above) the Earth stands still and the sunlight goes round it once a day – which is how we experience it on the ground. With “Sun” the sunlight stays put and the Earth turns once a day about its axis; your place, with your horizon and your small celestial sphere, rides along on its circle of latitude. The sunlight then always comes in from the left, and the Earth’s axis leans towards the Sun or away from it, depending on the season; dragging up or down tilts the picture about the direction of the sun’s rays. Both describe the same motion, only from a different standpoint. The choice applies to the zoomed-out view; “Your sky” always shows the view from where you stand. “Pause rotation” stops the daily turning in this figure; the race below has its own button.",
} satisfies SunsetCatalog;
