/**
 * 3D model of Sun, Earth and Moon (orrery, tasks 0025, 0027) – German source
 * catalog. The page shows the space view with time controls; camera,
 * surface view and explanations follow in tasks 0028–0030 (final page name in 0030).
 */
export default {
  // Head
  title: "Sonne, Erde, Mond in 3D",
  ogTitle: "Sonne, Erde und Mond als 3D-Modell",
  description:
    "Ein 3D-Modell von Sonne, Erde und Mond an ihren wirklichen Positionen: Lass die Zeit laufen und sieh Tage, Monate und das Jahr vergehen.",

  // Header
  eyebrow: "3D-Modell · im Aufbau",
  heading: "Sonne, Erde, Mond in 3D",
  standfirst:
    "Sonne, Erde und Mond stehen hier dort, wo sie zum gewählten Zeitpunkt wirklich sind. Lass die Zeit laufen: Die Erde dreht sich, der Mond umrundet die Erde, und beide ziehen um die Sonne.",

  // Figure
  figureHeading: "Sonne, Erde und Mond im Weltall",
  sceneAria:
    "3D-Modell am {when}, schräg von oben gesehen: die Sonne in der Mitte, die Erde mit geneigter Achse auf ihrer Bahn um die Sonne, der Mond auf seiner Bahn um die Erde. Mondphase: {phase}. {scale} {motion}",
  sceneAriaPlaying: "Die Zeit läuft.",
  sceneAriaPaused: "Die Zeit ist angehalten.",
  scaleNotTrue:
    "Nicht maßstabsgetreu – vergrößert: Sonne ×{sun}, Erde und Mond ×{body}, Abstand Erde–Mond ×{distance}",
  scaleTrue: "Maßstabsgetreu",
  noWebgl:
    "Dein Browser kann hier keine 3D-Grafik (WebGL) darstellen. Vielleicht ist die Hardwarebeschleunigung ausgeschaltet – in einem anderen Browser oder auf einem anderen Gerät sollte das Modell erscheinen.",

  // Legend
  legendHeading: "Was die Linien zeigen",
  legendEarthOrbit: "Bahn der Erde um die Sonne (durchgezogen)",
  legendMoonOrbit: "Bahn des Mondes um die Erde (gestrichelt)",
  legendAxis: "Erdachse: die Linie durch Nord- und Südpol, um die sich die Erde dreht",

  // Readout
  readoutWhen: "Zeitpunkt",
  readoutPhase: "Mondphase",
  dateTime: "{date}, {time}",

  // Time controls
  timeHeading: "Zeit",
  play: "Zeit laufen lassen",
  pause: "Zeit anhalten",
  speedLabel: "Geschwindigkeit",
  speedRealTime: "Echtzeit",
  speedHour: "1 Stunde pro Sekunde",
  speedDay: "1 Tag pro Sekunde",
  speedWeek: "1 Woche pro Sekunde",
  speedMonth: "30 Tage pro Sekunde",
  dateLabel: "Datum",
  timeLabel: "Uhrzeit",
  now: "Jetzt",
  timeZoneHint: "Datum und Uhrzeit gelten in der Zeitzone deines Geräts.",

  // Moon phases (keys of moonPhaseName())
  phaseNew: "Neumond",
  phaseWaxingCrescent: "Zunehmende Sichel",
  phaseFirstQuarter: "Zunehmender Halbmond",
  phaseWaxingGibbous: "Zunehmender Mond",
  phaseFull: "Vollmond",
  phaseWaningGibbous: "Abnehmender Mond",
  phaseLastQuarter: "Abnehmender Halbmond",
  phaseWaningCrescent: "Abnehmende Sichel",

  // Status note
  statusHeading: "Was hier noch kommt",
  statusText: "Dieses Erklärstück ist im Aufbau. Als Nächstes kommen:",
  statusCamera: "Drehen, Kippen und Zoomen mit Maus, Finger und Tastatur.",
  statusSurface: "Der Blick von einem Ort auf der Erde in den Himmel.",
  statusExplain: "Erklärungen und Beschriftungen zu dem, was das Modell zeigt.",
};
