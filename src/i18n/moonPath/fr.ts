import type { MoonPathCatalog } from "./index.ts";

/** Moon path page – French. Narrow no-break space (U+202F) before : ; ? ! and inside « ». */
export default {
  title: "La course de la Lune dans le ciel",
  description:
    "À quelle hauteur se trouvent le Soleil et la Lune aujourd’hui, au fil de l’année et sur le cycle de 18,6 ans ? Une vue interactive du ciel pour votre lieu.",

  heading: "À quelle hauteur est la Lune aujourd’hui ?",
  lede: "La Lune suit presque le même chemin que le Soleil dans le ciel, mais en un mois au lieu d’un an. C’est pourquoi la pleine lune monte haut en hiver et reste basse en été. Choisissez une date et une heure, et voyez par vous-même.",

  skyAriaNow: "{sky} — {when} : Lune {moon}, Soleil {sun}.",
  phaseAriaNow: "Phase de la Lune : {phase}",
  skyAria: "Le ciel du nord au nord en passant par le sud, avec la course du Soleil et de la Lune",
  skyMoonAlt: "Lune {deg}",
  skyMoonBelow: "Lune sous l’horizon",
  skyWindowFrom: "depuis {when}",
  skyWindowTo: "jusqu’à {when}",
  weekdayTime: "{weekday} {time}",

  dateLabel: "Date",
  placeLabel: "Lieu",
  timeLabel: "Heure",
  dayOfYearLabel: "Jour de l’année",
  prevFull: "‹ Pleine lune",
  nextFull: "Pleine lune ›",
  minusDay: "−1 jour",
  plusDay: "+1 jour",
  play: "Faire défiler les jours",
  stop: "Arrêter",
  now: "Maintenant",
  latLabel: "Latitude :",
  latNorth: "{lat}° Nord",
  latSouth: "{lat}° Sud",
  customLatitude: "Latitude personnalisée",
  when: "{date} à {time}",

  placeCologne: "Cologne",
  placeGliwice: "Gliwice",
  placeNorthCape: "Cap Nord",
  placeRome: "Rome",
  placeCairo: "Le Caire",
  placeQuito: "Équateur (Quito)",
  placeSydney: "Sydney",

  phaseAria: "Phase de la Lune",
  moonMaxCaption: "Point le plus haut de la Lune ce jour-là",
  moonMaxAt: "à {time}",
  moonNeverRises: "La Lune ne se lève pas ce jour-là",
  moonNowLabel: "Lune en ce moment",
  phaseLabel: "Phase",
  sunNoonLabel: "Soleil à midi",
  sunNowLabel: "Soleil en ce moment",
  nextFullLabel: "Prochaine pleine lune",
  altitudeUp: "{deg} de hauteur",
  belowHorizon: "sous l’horizon",
  phaseWithPercent: "{phase}, {percent}",

  phaseNew: "Nouvelle lune",
  phaseWaxingCrescent: "Premier croissant",
  phaseFirstQuarter: "Premier quartier",
  phaseWaxingGibbous: "Gibbeuse croissante",
  phaseFull: "Pleine lune",
  phaseWaningGibbous: "Gibbeuse décroissante",
  phaseLastQuarter: "Dernier quartier",
  phaseWaningCrescent: "Dernier croissant",

  tipFullMoons:
    "Parcourez l’année avec « Pleine lune › » : en décembre, elle monte haut ; en juin, elle reste basse au-dessus du sud.",
  tipPlay:
    "« Faire défiler les jours » montre comment, en quatre semaines, la Lune passe de haut en bas, puis remonte.",
  tipNorthCape: "Choisissez le cap Nord : la pleine lune d’été ne s’y lève parfois même pas.",

  yearHeading: "Une année de Lune en une image",
  yearText:
    "Chaque point est la position la plus haute de la Lune sur une journée ; plus il est clair, plus la Lune est pleine. Les grands cercles sont les pleines lunes. Elles se trouvent toujours à l’opposé de la ligne du Soleil : hautes quand le Soleil est bas.",
  legendMoonDailyMax: "Lune, point le plus haut du jour",
  legendFullMoon: "Pleine lune",
  legendSunNoon: "Soleil à midi",
  yearAria: "Point le plus haut de la Lune et du Soleil au fil de l’année",
  yearTip: "Astuce : touchez l’image pour aller à ce jour.",

  cycleHeading: "Le rythme de 18,6 ans",
  legendMoonRange: "Lune : la plus haute et la plus basse du mois",
  legendSunSeasons: "Soleil : été et hiver",
  cycleAria: "Amplitude de la hauteur de la Lune de 2015 à 2040",
  majorStandstill: "grand lunistice {year}",
  majorStandstillShort: "grand {year}",
  minorStandstill: "petit lunistice {year}",
  minorStandstillShort: "petit {year}",
  accuracyNote:
    "Calculé avec des formules orbitales simplifiées, précis à environ un demi-degré, sans la réfraction atmosphérique près de l’horizon. Heures dans le fuseau horaire de votre appareil.",
  // Structured explanations (task 0035)
  readHeading: "Comment lire la figure du ciel",
  readAltTerm: "Hauteur",
  readAltDef:
    "L’angle entre la Lune ou le Soleil et l’horizon : 0° sur l’horizon, 90° juste au-dessus de vous. Les lignes de repère à 30° et 60° aident à la lecture.",
  readDotsTerm: "Points sur la ligne de la Lune",
  readDotsDef:
    "La position de la Lune à chaque heure pile, de 12 heures en arrière à 12 heures en avant. À minuit, le jour de la semaine est indiqué.",
  readSeamTerm: "Ligne verticale en pointillés",
  readSeamDef:
    "Ici, le début et la fin de cette fenêtre de temps se rejoignent. La ligne de la Lune y est interrompue, car entre-temps la Lune est montée ou descendue.",
  readSunTerm: "Courbe orange en pointillés",
  readSunDef: "La course du Soleil ce jour-là.",
  cycleText:
    "L’orbite de la Lune autour de la Terre est inclinée d’un peu plus de 5° par rapport à l’orbite de la Terre autour du Soleil, et cette inclinaison tourne lentement, une fois tous les 18,6 ans. Tantôt elle renforce la montée et la descente mensuelles de la Lune, tantôt elle les atténue. C’est pourquoi l’écart entre la Lune la plus haute et la plus basse est tantôt énorme, tantôt petit.",
  termMajorStandstill: "Grand lunistice",
  defMajorStandstill:
    "La période où l’écart entre la Lune la plus haute et la plus basse est le plus grand (marquée sur la figure). La Lune monte alors plus haut et descend plus bas que le Soleil ne le fait jamais.",
  termMinorStandstill: "Petit lunistice",
  defMinorStandstill: "La période où cet écart est le plus petit.",
} satisfies MoonPathCatalog;
