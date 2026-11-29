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
    "Sonne, Erde und Mond stehen hier dort, wo sie zum gewählten Zeitpunkt wirklich sind. Lass die Zeit laufen: Die Erde dreht sich, der Mond umrundet die Erde, und beide ziehen um die Sonne. Zoom bis auf die Erde hinunter, dann siehst du Sonne und Mond über den Himmel deines Ortes ziehen.",

  // Figure
  figureHeading: "Sonne, Erde und Mond im Weltall",
  sceneAria: "3D-Modell am {when}, {view} Mondphase: {phase}. {scale} {motion}",
  sceneAriaPlaying: "Die Zeit läuft.",
  sceneAriaPaused: "Die Zeit ist angehalten.",
  viewAriaSystem:
    "{side}: die Sonne in der Mitte, die Erde mit geneigter Achse auf ihrer Bahn um die Sonne, der Mond auf seiner Bahn um die Erde.",
  viewAriaEarth:
    "{side}: die Erde mit geneigter Achse aus der Nähe, der Mond auf seiner Bahn um die Erde.",
  sideAbove: "schräg von oben gesehen",
  sideBelow: "schräg von unten gesehen",
  sideEdge: "von der Seite gesehen (in der Ebene der Erdbahn)",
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

  // View (task 0028)
  viewHeading: "Ansicht",
  viewHelpHeading: "So bewegst du die Ansicht",
  viewSystem: "Ganzes System",
  viewEarth: "Erde aus der Nähe",
  viewHintDrag: "Ziehen (Maus oder Finger): Ansicht drehen und kippen",
  viewHintZoom:
    "Mausrad oder zwei Finger: zoomen – nah an der Erde geht es weiter hinunter bis auf den Boden",
  viewHintKeys:
    "Tastatur, wenn das Bild ausgewählt ist: Pfeiltasten drehen (auf der Erde: umschauen), + und − zoomen",
  viewHintPresets:
    "Knöpfe unten im Bild: das ganze System, die Erde aus der Nähe oder auf der Erde stehen, an deinem Beobachtungsort",
  viewHintScale:
    "Je näher du der Erde kommst, desto näher sind die Größen am wahren Maßstab – das Schild oben links im Bild zeigt, wie stark vergrößert ist.",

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
  statusText:
    "Dieses Erklärstück ist im Aufbau. Als Nächstes kommen Erklärungen und Beschriftungen zu dem, was das Modell zeigt.",

  // Surface view (task 0029)
  viewSurface: "Auf der Erde stehen",
  enlargeSky: "Sonne und Mond vergrößern",
  viewHintSurface:
    "Auf der Erde: Ziehen dreht deinen Blick, Zoomen ändert den Ausschnitt; zoomst du weiter heraus, geht es zurück ins All.",
  viewAriaDescent: "auf dem Weg hinunter zum Beobachtungsort {place}.",
  viewAriaSurface:
    "vom Boden in {place} gesehen, Blick nach {direction}, {sky}: Sonne {sun}; Mond {moon}.",
  dirN: "Norden",
  dirNE: "Nordosten",
  dirE: "Osten",
  dirSE: "Südosten",
  dirS: "Süden",
  dirSW: "Südwesten",
  dirW: "Westen",
  dirNW: "Nordwesten",
  skyDay: "Tag",
  skyTwilight: "Dämmerung",
  skyNight: "Nacht",
  scaleSkyEnlarged: "Nicht maßstabsgetreu – Sonne und Mond ×{factor} vergrößert",
  readoutSun: "Sonne",
  readoutMoon: "Mond",
  bodyAbove: "{alt} über dem Horizont, Azimut {az} ({dir})",
  bodyBelow: "{alt} unter dem Horizont, Azimut {az} ({dir})",
  placeLabel: "Beobachtungsort",
  placeCustom: "Eigener Ort",
  placeHint:
    "Der Ort bestimmt den Blick vom Boden und die Angaben zu Sonne und Mond. Er wird in deinem Browser gespeichert und gilt auch auf der Mondbahn-Seite.",
  termsHeading: "Was die Winkel bedeuten",
  termAltitude: "Höhe",
  termAltitudeDef:
    "Der Winkel zwischen Sonne oder Mond und dem Horizont: 0° liegt auf dem Horizont, 90° genau über dir. Unter dem Horizont ist der Himmelskörper von deinem Ort aus nicht zu sehen.",
  termAzimuth: "Azimut",
  termAzimuthDef:
    "Die Himmelsrichtung, im Uhrzeigersinn von Norden aus gezählt: Norden 0°, Osten 90°, Süden 180°, Westen 270°.",
  refractionNote:
    "Sonne und Mond stehen hier an ihrem geometrischen Ort, ohne die Lichtbrechung der Luft (Refraktion): Nahe am Horizont erscheinen sie in Wirklichkeit etwa ein halbes Grad höher.",
  legendObserver: "Roter Punkt auf der Erde: dein Beobachtungsort",
  legendHorizon: "Auf der Erde: der Horizont mit den Himmelsrichtungen",
  legendGrid: "Auf der Erde: Linien für 30° und 60° Höhe",
};
