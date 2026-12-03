import type { OrreryCatalog } from "./index.ts";

/** 3D model of Sun, Earth and Moon (orrery) – English (British spelling). */
export default {
  title: "Sun, Earth and Moon in 3D",
  ogTitle: "Sun, Earth and Moon as a 3D model",
  description:
    "A 3D model of the Sun, the Earth and the Moon at their real positions: let time run and watch the days, months and the year go by.",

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
    "Not to scale – enlarged compared with the Sun–Earth distance: Sun ×{sun}, Earth and Moon ×{body}, Earth–Moon distance ×{distance}",
  scaleTrue: "To scale",
  noWebgl:
    "Your browser cannot show 3D graphics (WebGL) here. Hardware acceleration may be switched off – the model should appear in another browser or on another device.",
  noWebglOthers: "These explainers work without 3D graphics:",

  legendHeading: "What the lines show",
  legendEarthOrbit:
    "The Earth’s orbit around the Sun (solid line). Close up you only see the part near the Earth – farther away it fades out.",
  legendMoonOrbit: "The Moon’s orbit around the Earth (dashed line)",
  legendAxis: "Earth’s axis: the line through the North and South Poles that the Earth turns about",

  viewHeading: "View",
  viewHelpHeading: "How to move the view",
  viewSystem: "Whole system",
  viewEarth: "Earth close up",
  viewHintDrag: "Drag (mouse or finger): turn and tilt the view",
  viewHintKeys:
    "Keyboard, once the picture is selected: arrow keys turn (on the Earth: look around), + and − zoom",
  viewHintPresets:
    "Buttons at the bottom of the picture: the whole system, the Earth close up, or standing on the Earth at your place",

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
  phaseShortWaxing: "waxing",
  phaseShortWaning: "waning",
  phaseIconAria: "{phase}, {percent} lit",

  // Surface view (task 0029)
  viewSurface: "Stand on the Earth",
  enlargeSky: "Always enlarge the Sun and Moon",
  viewHintSurface:
    "On the Earth: drag to look around, zoom to see more or less of the sky. Keep zooming out firmly to lift off and rise back into space; a short zoom keeps you on the ground.",
  viewHintWide:
    "Zoomed all the way out, you see more than half the horizon – from east through south to west, say – as through a fisheye lens. That is why the horizon looks curved when you look up; in reality it is level.",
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

  // Header, view help (final texts, task 0030)
  eyebrow: "3D model",
  viewHintZoom:
    "Mouse wheel over the figure or two fingers: zoom – close to the Earth, it goes on down to the ground. Next to the figure, the wheel scrolls the page as usual.",

  // Labels in the figure, things to try, what the model shows (task 0030)
  labelSun: "Sun",
  labelEarth: "Earth",
  labelMoon: "Moon",
  labelAxis: "Earth’s axis",
  labelEarthOrbit: "Earth’s orbit (ecliptic)",
  labelMoonOrbit: "Moon’s orbit",
  labelTerminator: "Day–night line",
  labelObserver: "Your place",
  tryHeading: "Things to try",
  tryIntro:
    "Each button picks a view and a speed and lets time run. You can stop it at any time with the Pause time button.",
  tryDayHeading: "One day: the Earth turns",
  tryDayText:
    "The Earth turns once about its axis in 24 hours. Seen from the side, the day–night line runs across the Earth. When your place – the red dot – turns across it into daylight, the Sun rises for you; when it turns onto the night side, the Sun sets.",
  tryDaySpace: "Watch from space",
  tryDayGround: "Watch from the ground",
  tryMonthHeading: "One month: the Moon’s phases",
  tryMonthText:
    "The Moon circles the Earth in about a month. From above you can see that the half of the Moon facing the Sun is always lit. From the Earth we see more or less of that lit half, depending on where the Moon is – these are the Moon’s phases. The phase is also given below the figure.",
  tryMonthButton: "View the Moon’s orbit from above",
  tryYearHeading: "One year: the seasons",
  tryYearText:
    "The Earth’s axis is tilted and points in the same direction in space all year round. So in June the northern hemisphere is tilted to the Sun – it is summer there – and in December the southern hemisphere is.",
  tryYearButton: "Watch one year",
  tryYearLink: "Sunset: why sunsets last longer or shorter with the seasons",
  tryNodesHeading: "18.6 years: the Moon’s orbit turns",
  tryNodesText:
    "The Moon’s orbit is tilted by about 5° to the Earth’s orbit. Its two nodes (see below) go all the way round once in 18.6 years – which is why the Moon climbs higher in the sky in some years than in others. The tilt is not exaggerated in the model, so it is small: the button shows the Earth almost exactly edge-on.",
  tryNodesButton: "Watch 18.6 years",
  tryNodesLink: "Moon path: how high the Moon climbs in these years",
  seeHeading: "What the model shows",
  termsSceneHeading: "Terms in the figure",
  termEcliptic: "Ecliptic",
  termEclipticDef:
    "The plane in which the Earth travels around the Sun (in the figure: the Earth’s orbit). Seen from the Earth, the Sun moves along the ecliptic through the constellations over the year.",
  termAxis: "Earth’s axis",
  termAxisDef:
    "The imaginary line through the North and South Poles that the Earth turns about once a day. It is tilted by about 23.4° from the perpendicular to the ecliptic and always points the same way, at the Pole Star.",
  termTerminator: "Day–night line (terminator)",
  termTerminatorDef:
    "The line that separates the half of the Earth (or of the Moon) lit by the Sun from the dark half. Anyone standing on it sees the Sun rise or set.",
  termMoonOrbit: "Moon’s orbit",
  termMoonOrbitDef:
    "The Moon goes once around the Earth in about 27.3 days. It takes about 29.5 days to show the same phase again, because meanwhile the Earth has moved on along its orbit around the Sun.",
  termNodes: "Nodes",
  termNodesDef:
    "The two points where the Moon’s orbit crosses the plane of the ecliptic. A solar or lunar eclipse happens only when a new or full moon falls close to a node.",
  termPhase: "Moon phase",
  termPhaseDef:
    "How much of the Moon’s lit half we see from the Earth: from new moon (none of it) through the quarters to full moon (all of it).",
  termStars: "Stars",
  termStarsDef:
    "From the ground at night you see about 100 of the brightest stars, among them Orion, the Great Bear, Cassiopeia and the Southern Cross. At dusk the brightest appear first. Their places in the sky are true.",
  // Planets (task 0037)
  planetMercury: "Mercury",
  planetVenus: "Venus",
  planetMars: "Mars",
  planetJupiter: "Jupiter",
  planetSaturn: "Saturn",
  readoutPlanets: "Planets",
  planetsAbove: "above the horizon: {list}",
  planetsNone: "none above the horizon",
  viewAriaPlanets: {
    one: "The planet {list} shines in the sky.",
    other: "The planets {list} shine in the sky.",
  },
  termPlanets: "Planets",
  termPlanetsDef:
    "Mercury, Venus, Mars, Jupiter and Saturn can be seen with the naked eye. They do not shine by themselves but by the Sun’s light, and they wander slowly past the stars along the ecliptic. After the Moon, Venus and Jupiter are often the brightest points in the night sky.",
  scaleHeading: "Why the model is not to scale",
  scaleText:
    "In reality the Sun is 109 times as wide as the Earth and 150 million km away from it. The Moon is 384,000 km away, about 30 Earth diameters. From far away the Earth and the Moon would be invisibly small, and the whole of the Moon’s orbit would be smaller than the Sun.",
  scaleEnlarged:
    "From far away, the Sun, the Earth and the Moon are drawn enlarged, and the Moon further from the Earth. The badge at the top left of the figure gives the factors. The factors are measured against the Sun–Earth distance, which is always true: “Sun ×25” means the Sun is drawn 25 times as large as it really would be at that distance.",
  scaleCloser:
    "The closer you come to the Earth, the smaller the factors. Close to the Earth, all sizes are true.",
  scaleGround:
    "On the ground, the wide view shows the Sun and the Moon enlarged, so you can see the Moon’s phase. Zoom in and both shrink to their true size: about half a degree across. With “Always enlarge the Sun and Moon”, they stay at least five times their size as you zoom in.",
  scaleDirections:
    "Directions are always true, and the Earth is always at its true distance from the Sun.",
  scalePhase:
    "Because the Moon is drawn further away when seen from afar, sunlight falls on it a little differently in the figure than in reality: around the quarters, its day–night line can be tilted by up to about 13°. The Moon phase below the figure is always the real one.",
  speedHeading: "Why the Earth seems to spin oddly at high speed",
  speedText:
    "At 1 week and 30 days per second, the Earth turns 7 to 30 times a second – more often than the screen shows new pictures. Its spin then looks random or even backwards, like the wheels of a carriage in a film.",
} satisfies OrreryCatalog;
