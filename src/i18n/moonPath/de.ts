/**
 * Moon path page (Mondbahn) – German source catalog. Messages may contain
 * `<strong>`/`<em>` (see ../rich.ts) and `{name}` placeholders.
 */
export default {
  // Head
  title: "Mondbahn am Himmel",
  description:
    "Wie hoch stehen Sonne und Mond heute, im Lauf eines Jahres und im 18,6-Jahre-Zyklus? Interaktive Himmelsansicht für deinen Ort.",

  // Header
  heading: "Wie hoch steht der Mond heute?",
  lede: "Der Mond läuft fast dieselbe Bahn wie die Sonne, nur in einem Monat statt in einem Jahr. Deshalb klettert der Vollmond im Winter hoch und bleibt im Sommer tief. Stell Datum und Uhrzeit ein und sieh es dir an.",

  // Sky figure
  skyAriaNow: "{sky} — {when}: Mond {moon}, Sonne {sun}.",
  phaseAriaNow: "Mondphase: {phase}",
  skyAria: "Himmel von Nord über Süd bis Nord mit Tagesbahn von Sonne und Mond",
  readHeading: "So liest du das Himmelsbild",
  readAltTerm: "Höhe",
  readAltDef:
    "Der Winkel zwischen Mond oder Sonne und dem Horizont: 0° liegt auf dem Horizont, 90° genau über dir. Die Hilfslinien bei 30° und 60° helfen beim Ablesen.",
  readDotsTerm: "Punkte auf der Mondlinie",
  readDotsDef:
    "Wo der Mond zur jeweiligen vollen Stunde steht, von 12 Stunden zurück bis 12 Stunden voraus. Bei Mitternacht steht der Wochentag dabei.",
  readSeamTerm: "Gestrichelte senkrechte Linie",
  readSeamDef:
    "Hier treffen Anfang und Ende dieses Zeitfensters aufeinander. Die Mondlinie ist dort unterbrochen, weil der Mond inzwischen höher oder tiefer gewandert ist.",
  readSunTerm: "Orange gestrichelte Kurve",
  readSunDef: "Die Bahn der Sonne an diesem Tag.",
  /** Label at the highest point of the moon path. */
  skyMoonAlt: "Mond {deg}",
  skyMoonBelow: "Mond unter dem Horizont",
  /** Start and end of the ±12 h window; {when} is weekday + time. */
  skyWindowFrom: "ab {when}",
  skyWindowTo: "bis {when}",
  /** Weekday and time, e.g. "Mo 0:00". */
  weekdayTime: "{weekday} {time}",

  // Controls
  dateLabel: "Datum",
  placeLabel: "Ort",
  timeLabel: "Uhrzeit",
  dayOfYearLabel: "Tag im Jahr",
  prevFull: "‹ Vollmond",
  nextFull: "Vollmond ›",
  minusDay: "−1 Tag",
  plusDay: "+1 Tag",
  play: "Tage abspielen",
  stop: "Anhalten",
  now: "Jetzt",
  latLabel: "Geografische Breite:",
  latNorth: "{lat}° Nord",
  latSouth: "{lat}° Süd",
  customLatitude: "Eigene Breite",
  /** Date and time above the controls. */
  when: "{date}, {time} Uhr",

  // Places (preset menu)
  placeCologne: "Köln",
  placeGliwice: "Gliwice",
  placeNorthCape: "Nordkap",
  placeRome: "Rom",
  placeCairo: "Kairo",
  placeQuito: "Äquator (Quito)",
  placeSydney: "Sydney",

  // Readouts
  phaseAria: "Mondphase",
  moonMaxCaption: "Höchster Mondstand an diesem Tag",
  moonMaxAt: "um {time} Uhr",
  moonNeverRises: "Der Mond geht an diesem Tag nicht auf",
  moonNowLabel: "Mond gerade",
  phaseLabel: "Phase",
  sunNoonLabel: "Sonne mittags",
  sunNowLabel: "Sonne gerade",
  nextFullLabel: "Nächster Vollmond",
  altitudeUp: "{deg} hoch",
  belowHorizon: "unter dem Horizont",
  phaseWithPercent: "{phase}, {percent}",

  // Moon phases (keys of moonPhaseName())
  phaseNew: "Neumond",
  phaseWaxingCrescent: "Zunehmende Sichel",
  phaseFirstQuarter: "Zunehmender Halbmond",
  phaseWaxingGibbous: "Zunehmender Mond",
  phaseFull: "Vollmond",
  phaseWaningGibbous: "Abnehmender Mond",
  phaseLastQuarter: "Abnehmender Halbmond",
  phaseWaningCrescent: "Abnehmende Sichel",

  // Tips
  tipFullMoons:
    "Spring mit „Vollmond ›“ durchs Jahr: Im Dezember steht er hoch, im Juni flach über dem Süden.",
  tipPlay:
    "„Tage abspielen“ zeigt, wie der Mond in vier Wochen von hoch nach tief und wieder zurück wandert.",
  tipNorthCape: "Wähl das Nordkap: Dort geht der Sommervollmond manchmal gar nicht auf.",

  // Year figure
  yearHeading: "Ein Jahr Mond in einem Bild",
  yearText:
    "Jeder Punkt ist der höchste Stand des Mondes an einem Tag, heller heißt voller. Die großen Kreise sind die Vollmonde. Sie liegen immer gegenüber der Sonnenlinie: hoch, wenn die Sonne tief steht.",
  legendMoonDailyMax: "Mond, Tageshöchststand",
  legendFullMoon: "Vollmond",
  legendSunNoon: "Sonne mittags",
  yearAria: "Höchststand von Mond und Sonne über das Jahr",
  yearTip: "Tipp: Tippe in das Bild, um zu diesem Tag zu springen.",

  // 18.6-year figure
  cycleHeading: "Der 18,6-Jahre-Rhythmus",
  cycleText:
    "Die Bahn des Mondes um die Erde ist um gut 5° gegen die Bahn der Erde um die Sonne gekippt, und diese Kippung dreht sich langsam einmal in 18,6 Jahren herum. Mal verstärkt sie das monatliche Auf und Ab des Mondes, mal schwächt sie es ab. Darum ist der Abstand zwischen höchstem und tiefstem Mond manchmal riesig und manchmal klein.",
  termMajorStandstill: "Große Mondwende",
  defMajorStandstill:
    "Die Zeit, in der der Abstand zwischen höchstem und tiefstem Mond am größten ist (im Bild markiert). Dann steigt der Mond höher und sinkt tiefer, als die Sonne es je tut.",
  termMinorStandstill: "Kleine Mondwende",
  defMinorStandstill: "Die Zeit, in der dieser Abstand am kleinsten ist.",
  legendMoonRange: "Mond: höchster und tiefster Stand im Monat",
  legendSunSeasons: "Sonne: Sommer und Winter",
  cycleAria: "Spanne der Mondhöhe von 2015 bis 2040",
  /** Standstill labels in the figure; {year} is the year. Short forms for narrow screens. */
  majorStandstill: "große Mondwende {year}",
  majorStandstillShort: "groß {year}",
  minorStandstill: "kleine Mondwende {year}",
  minorStandstillShort: "klein {year}",
  accuracyNote:
    "Berechnet mit vereinfachten Bahnformeln, genau auf etwa ein halbes Grad, ohne Lichtbrechung am Horizont. Uhrzeiten in der Zeitzone deines Geräts.",
};
