/**
 * 3D model of Sun, Earth and Moon (orrery, epic tasks 0025–0030) – German
 * source catalog: space view, time controls, camera, surface view, labels in
 * the figure, things to try and what the model shows.
 */
export default {
  // Head
  title: "Sonne, Erde, Mond in 3D",
  ogTitle: "Sonne, Erde und Mond als 3D-Modell",
  description:
    "Ein 3D-Modell von Sonne, Erde und Mond an ihren wirklichen Positionen: Lass die Zeit laufen und sieh Tage, Monate und das Jahr vergehen.",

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
    "Nicht maßstabsgetreu – vergrößert gegenüber dem Abstand Sonne–Erde: Sonne ×{sun}, Erde und Mond ×{body}, Abstand Erde–Mond ×{distance}",
  scaleTrue: "Maßstabsgetreu",
  noWebgl:
    "Dein Browser kann hier keine 3D-Grafik (WebGL) darstellen. Vielleicht ist die Hardwarebeschleunigung ausgeschaltet – in einem anderen Browser oder auf einem anderen Gerät sollte das Modell erscheinen.",
  noWebglOthers: "Diese Erklärseiten kommen ohne 3D-Grafik aus:",

  // Legend
  legendHeading: "Was die Linien zeigen",
  legendEarthOrbit:
    "Bahn der Erde um die Sonne (durchgezogen). Aus der Nähe siehst du nur ihr Stück bei der Erde – weiter weg verblasst sie.",
  legendMoonOrbit: "Bahn des Mondes um die Erde (gestrichelt)",
  legendAxis: "Erdachse: die Linie durch Nord- und Südpol, um die sich die Erde dreht",

  // View (task 0028)
  viewHeading: "Ansicht",
  viewHelpHeading: "So bewegst du die Ansicht",
  viewSystem: "Ganzes System",
  viewEarth: "Erde aus der Nähe",
  viewHintDrag: "Ziehen (Maus oder Finger): Ansicht drehen und kippen",
  viewHintKeys:
    "Tastatur, wenn das Bild ausgewählt ist: Pfeiltasten drehen (auf der Erde: umschauen), + und − zoomen",
  viewHintPresets:
    "Knöpfe unten im Bild: das ganze System, die Erde aus der Nähe oder auf der Erde stehen, an deinem Beobachtungsort",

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
  phaseShortWaxing: "zunehmend",
  phaseShortWaning: "abnehmend",
  phaseIconAria: "{phase}, {percent} beleuchtet",

  // Surface view (task 0029)
  viewSurface: "Auf der Erde stehen",
  enlargeSky: "Sonne und Mond immer vergrößern",
  viewHintSurface:
    "Auf der Erde: Ziehen dreht deinen Blick, Zoomen ändert den Ausschnitt. Zoomst du kräftig weiter heraus, hebst du ab und es geht zurück ins All; ein kurzes Zoomen hält dich am Boden.",
  viewHintWide:
    "Ganz herausgezoomt siehst du mehr als den halben Horizont, zum Beispiel von Osten über Süden bis Westen – wie durch ein Fischaugen-Objektiv. Darum wirkt der Horizont gebogen, sobald du nach oben schaust; in Wirklichkeit ist er waagerecht.",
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

  // Header, view help (final texts, task 0030)
  eyebrow: "3D-Modell",
  viewHintZoom:
    "Mausrad über dem Bild oder zwei Finger: zoomen – nah an der Erde geht es weiter hinunter bis auf den Boden. Neben dem Bild scrollt das Mausrad wie gewohnt die Seite.",

  // Labels in the figure, things to try, what the model shows (task 0030)
  labelSun: "Sonne",
  labelEarth: "Erde",
  labelMoon: "Mond",
  labelAxis: "Erdachse",
  labelEarthOrbit: "Erdbahn (Ekliptik)",
  labelMoonOrbit: "Mondbahn",
  labelTerminator: "Tag-Nacht-Grenze",
  labelObserver: "Dein Ort",
  tryHeading: "Probier es aus",
  tryIntro:
    "Jeder Knopf wählt eine Ansicht und eine Geschwindigkeit und lässt die Zeit laufen. Anhalten kannst du jederzeit mit „Zeit anhalten“.",
  tryDayHeading: "Ein Tag: Die Erde dreht sich",
  tryDayText:
    "Die Erde dreht sich in 24 Stunden einmal um ihre Achse. Von der Seite siehst du die Tag-Nacht-Grenze als Linie über die Erde. Dreht dein Ort – der rote Punkt – über diese Grenze in den Tag, geht für dich die Sonne auf; dreht er auf die Nachtseite, geht sie unter.",
  tryDaySpace: "Aus dem All ansehen",
  tryDayGround: "Vom Boden ansehen",
  tryMonthHeading: "Ein Monat: Die Mondphasen",
  tryMonthText:
    "Der Mond umrundet die Erde in etwa einem Monat. Von oben siehst du: Die Hälfte des Mondes, die zur Sonne zeigt, ist immer hell. Von der Erde aus sehen wir je nach Stellung des Mondes mal mehr, mal weniger von dieser hellen Hälfte – das sind die Mondphasen. Die Phase steht auch unter dem Bild.",
  tryMonthButton: "Mondbahn von oben ansehen",
  tryYearHeading: "Ein Jahr: Die Jahreszeiten",
  tryYearText:
    "Die Erdachse ist geneigt und zeigt das ganze Jahr in dieselbe Richtung im Weltall. Im Juni ist deshalb die Nordhalbkugel der Sonne zugeneigt – dort ist Sommer –, im Dezember die Südhalbkugel.",
  tryYearButton: "Ein Jahr ansehen",
  tryYearLink: "Sonnenuntergang: warum er je nach Jahreszeit verschieden lang dauert",
  tryNodesHeading: "18,6 Jahre: Die Mondbahn dreht sich",
  tryNodesText:
    "Die Mondbahn ist um etwa 5° gegen die Erdbahn geneigt. Ihre zwei Knoten (siehe unten) wandern in 18,6 Jahren einmal ganz herum – deshalb steigt der Mond in manchen Jahren höher am Himmel als in anderen. Die Neigung ist im Modell nicht übertrieben, also klein: Der Knopf zeigt die Erde fast genau von der Seite.",
  tryNodesButton: "18,6 Jahre ansehen",
  tryNodesLink: "Mondbahn: wie hoch der Mond in diesen Jahren steigt",
  seeHeading: "Was du im Modell siehst",
  termsSceneHeading: "Begriffe im Bild",
  termEcliptic: "Ekliptik",
  termEclipticDef:
    "Die Ebene, in der die Erde um die Sonne läuft (im Bild: die Erdbahn). Von der Erde aus gesehen wandert die Sonne im Lauf eines Jahres entlang der Ekliptik durch die Sternbilder.",
  termAxis: "Erdachse",
  termAxisDef:
    "Die gedachte Linie durch Nord- und Südpol, um die sich die Erde einmal am Tag dreht. Sie ist um etwa 23,4° gegen die Senkrechte auf der Ekliptik geneigt und zeigt immer in dieselbe Richtung, zum Polarstern.",
  termTerminator: "Tag-Nacht-Grenze",
  termTerminatorDef:
    "Die Linie, die die von der Sonne beleuchtete Hälfte der Erde (oder des Mondes) von der dunklen trennt. Wer gerade auf ihr steht, sieht die Sonne auf- oder untergehen.",
  termMoonOrbit: "Mondbahn",
  termMoonOrbitDef:
    "Der Mond läuft in etwa 27,3 Tagen einmal um die Erde. Bis er wieder dieselbe Phase zeigt, vergehen etwa 29,5 Tage, weil die Erde inzwischen ein Stück weiter um die Sonne gezogen ist.",
  termNodes: "Knoten",
  termNodesDef:
    "Die zwei Punkte, an denen die Mondbahn die Ebene der Ekliptik kreuzt. Nur wenn Neu- oder Vollmond nahe bei einem Knoten steht, gibt es eine Sonnen- oder Mondfinsternis.",
  termPhase: "Mondphase",
  termPhaseDef:
    "Wie viel von der beleuchteten Hälfte des Mondes wir von der Erde aus sehen: vom Neumond (nichts) über den Halbmond bis zum Vollmond (alles).",
  termStars: "Sterne",
  termStarsDef:
    "Vom Boden aus siehst du nachts die etwa 100 hellsten Sterne, darunter Orion, den Großen Wagen, Kassiopeia und das Kreuz des Südens. In der Dämmerung erscheinen die hellsten zuerst. Ihre Orte am Himmel stimmen.",
  // Planets (task 0037)
  planetMercury: "Merkur",
  planetVenus: "Venus",
  planetMars: "Mars",
  planetJupiter: "Jupiter",
  planetSaturn: "Saturn",
  readoutPlanets: "Planeten",
  planetsAbove: "über dem Horizont: {list}",
  planetsNone: "keiner über dem Horizont",
  viewAriaPlanets: {
    one: "Am Himmel leuchtet der Planet {list}.",
    other: "Am Himmel leuchten die Planeten {list}.",
  },
  termPlanets: "Planeten",
  termPlanetsDef:
    "Merkur, Venus, Mars, Jupiter und Saturn sieht man mit bloßem Auge. Sie leuchten nicht selbst, sondern im Licht der Sonne, und wandern langsam entlang der Ekliptik an den Sternen vorbei. Nach dem Mond sind Venus und Jupiter oft die hellsten Punkte am Nachthimmel.",
  scaleHeading: "Warum das Modell nicht maßstabsgetreu ist",
  scaleText:
    "In Wirklichkeit ist die Sonne 109-mal so breit wie die Erde und 150 Millionen km von ihr entfernt. Der Mond ist 384.000 km weit weg, etwa 30 Erddurchmesser. Aus der Ferne wären Erde und Mond unsichtbar klein, und die ganze Mondbahn wäre kleiner als die Sonne.",
  scaleEnlarged:
    "Aus der Ferne sind Sonne, Erde und Mond vergrößert gezeichnet, und der Mond steht weiter von der Erde weg. Das Schild oben links im Bild nennt die Faktoren. Die Faktoren beziehen sich auf den Abstand Sonne–Erde, der immer stimmt: „Sonne ×25“ heißt, die Sonne ist 25-mal so groß gezeichnet, wie sie bei diesem Abstand wirklich wäre.",
  scaleCloser:
    "Je näher du der Erde kommst, desto kleiner werden die Faktoren. Nah an der Erde stimmen alle Größen.",
  scaleGround:
    "Auf dem Boden sind Sonne und Mond in der weiten Ansicht vergrößert, damit du die Mondphase erkennst. Zoomst du hinein, schrumpfen beide auf ihre wahre Größe: etwa ein halbes Grad. Mit „Sonne und Mond immer vergrößern“ bleiben sie auch beim Hineinzoomen mindestens fünfmal so groß.",
  scaleDirections:
    "Richtungen stimmen immer, und die Erde steht immer im wahren Abstand von der Sonne.",
  scalePhase:
    "Weil der Mond aus der Ferne weiter weg gezeichnet ist, fällt das Sonnenlicht im Bild etwas anders auf ihn als in Wirklichkeit: Bei Halbmond kann seine Tag-Nacht-Grenze bis zu etwa 13° schief stehen. Die Mondphase unter dem Bild ist immer die wirkliche.",
  speedHeading: "Warum sich die Erde bei hoher Geschwindigkeit seltsam dreht",
  speedText:
    "Bei „1 Woche“ und „30 Tage pro Sekunde“ dreht sich die Erde 7- bis 30-mal pro Sekunde – öfter, als der Bildschirm neue Bilder zeigt. Ihr Drehen sieht dann zufällig oder sogar rückwärts aus, wie die Räder einer Kutsche im Film.",
};
