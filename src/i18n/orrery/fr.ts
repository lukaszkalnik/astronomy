import type { OrreryCatalog } from "./index.ts";

/** 3D model of Sun, Earth and Moon (orrery) – French. Narrow no-break space (U+202F) before : ; ? ! and inside « ». */
export default {
  title: "Soleil, Terre et Lune en 3D",
  ogTitle: "Le Soleil, la Terre et la Lune en maquette 3D",
  description:
    "Une maquette 3D du Soleil, de la Terre et de la Lune à leurs vraies positions : faites avancer le temps et regardez passer les jours, les mois et l’année.",

  eyebrow: "Maquette 3D · en construction",
  heading: "Soleil, Terre et Lune en 3D",
  standfirst:
    "Le Soleil, la Terre et la Lune sont placés ici là où ils se trouvent vraiment au moment choisi. Faites avancer le temps : la Terre tourne sur elle-même, la Lune tourne autour de la Terre, et toutes deux font le tour du Soleil. Zoomez jusqu’au sol et regardez le Soleil et la Lune traverser le ciel de votre lieu.",

  figureHeading: "Le Soleil, la Terre et la Lune dans l’espace",
  sceneAria: "Maquette 3D le {when}, {view} Phase de la Lune : {phase}. {scale} {motion}",
  sceneAriaPlaying: "Le temps avance.",
  sceneAriaPaused: "Le temps est arrêté.",
  viewAriaSystem:
    "{side} : le Soleil au centre, la Terre avec son axe incliné sur son orbite autour du Soleil, la Lune sur son orbite autour de la Terre.",
  viewAriaEarth:
    "{side} : la Terre et son axe incliné vus de près, la Lune sur son orbite autour de la Terre.",
  sideAbove: "vue de biais et d’en haut",
  sideBelow: "vue de biais et d’en bas",
  sideEdge: "vue par la tranche (dans le plan de l’orbite de la Terre)",
  scaleNotTrue:
    "Pas à l’échelle – agrandis : Soleil ×{sun}, Terre et Lune ×{body}, distance Terre–Lune ×{distance}",
  scaleTrue: "À l’échelle",
  noWebgl:
    "Votre navigateur ne peut pas afficher ici de graphismes 3D (WebGL). L’accélération matérielle est peut-être désactivée – la maquette devrait s’afficher dans un autre navigateur ou sur un autre appareil.",

  legendHeading: "Ce que montrent les lignes",
  legendEarthOrbit: "Orbite de la Terre autour du Soleil (trait plein)",
  legendMoonOrbit: "Orbite de la Lune autour de la Terre (tirets)",
  legendAxis:
    "Axe de la Terre : la ligne qui passe par les pôles Nord et Sud et autour de laquelle la Terre tourne",

  viewHeading: "Vue",
  viewHelpHeading: "Comment déplacer la vue",
  viewSystem: "Tout le système",
  viewEarth: "La Terre de près",
  viewHintDrag: "Faire glisser (souris ou doigt) : tourner et incliner la vue",
  viewHintZoom:
    "Molette de la souris ou deux doigts : zoomer – tout près de la Terre, on descend jusqu’au sol",
  viewHintKeys:
    "Au clavier, une fois l’image sélectionnée : les flèches tournent la vue (sur la Terre : regarder autour de soi), + et − zooment",
  viewHintPresets:
    "Boutons en bas de l’image : tout le système, la Terre de près, ou se tenir sur la Terre à votre lieu d’observation",
  viewHintScale:
    "Plus vous vous approchez de la Terre, plus les tailles se rapprochent de l’échelle réelle – l’étiquette en haut à gauche de l’image indique de combien elles sont agrandies.",

  readoutWhen: "Date et heure",
  readoutPhase: "Phase de la Lune",
  dateTime: "{date} à {time}",

  timeHeading: "Temps",
  play: "Faire avancer le temps",
  pause: "Arrêter le temps",
  speedLabel: "Vitesse",
  speedRealTime: "Temps réel",
  speedHour: "1 heure par seconde",
  speedDay: "1 jour par seconde",
  speedWeek: "1 semaine par seconde",
  speedMonth: "30 jours par seconde",
  dateLabel: "Date",
  timeLabel: "Heure",
  now: "Maintenant",
  timeZoneHint: "La date et l’heure sont celles du fuseau horaire de votre appareil.",

  phaseNew: "Nouvelle lune",
  phaseWaxingCrescent: "Premier croissant",
  phaseFirstQuarter: "Premier quartier",
  phaseWaxingGibbous: "Gibbeuse croissante",
  phaseFull: "Pleine lune",
  phaseWaningGibbous: "Gibbeuse décroissante",
  phaseLastQuarter: "Dernier quartier",
  phaseWaningCrescent: "Dernier croissant",

  statusHeading: "Ce qui reste à venir",
  statusText:
    "Cette explication est en construction. Prochaine étape : des explications et des légendes pour ce que montre la maquette.",

  // Surface view (task 0029)
  viewSurface: "Se tenir sur la Terre",
  enlargeSky: "Agrandir le Soleil et la Lune",
  viewHintSurface:
    "Sur la Terre : faites glisser pour regarder autour de vous, zoomez pour voir plus ou moins de ciel ; en dézoomant encore, vous remontez dans l’espace.",
  viewAriaDescent: "en descente vers le lieu d’observation : {place}.",
  viewAriaSurface:
    "vu depuis le sol à {place}, regard vers {direction}, {sky} : Soleil {sun} ; Lune {moon}.",
  dirN: "le nord",
  dirNE: "le nord-est",
  dirE: "l’est",
  dirSE: "le sud-est",
  dirS: "le sud",
  dirSW: "le sud-ouest",
  dirW: "l’ouest",
  dirNW: "le nord-ouest",
  skyDay: "de jour",
  skyTwilight: "au crépuscule",
  skyNight: "de nuit",
  scaleSkyEnlarged: "Pas à l’échelle – Soleil et Lune agrandis ×{factor}",
  readoutSun: "Soleil",
  readoutMoon: "Lune",
  bodyAbove: "{alt} au-dessus de l’horizon, azimut {az} ({dir})",
  bodyBelow: "{alt} sous l’horizon, azimut {az} ({dir})",
  placeLabel: "Lieu d’observation",
  placeCustom: "Autre lieu",
  placeHint:
    "Le lieu détermine la vue depuis le sol et la position du Soleil et de la Lune. Il est enregistré dans votre navigateur et sert aussi sur la page de la course de la Lune.",
  termsHeading: "Que signifient ces angles ?",
  termAltitude: "Hauteur",
  termAltitudeDef:
    "L’angle entre le Soleil ou la Lune et l’horizon : 0° sur l’horizon, 90° juste au-dessus de vous. Sous l’horizon, l’astre n’est pas visible depuis votre lieu.",
  termAzimuth: "Azimut",
  termAzimuthDef:
    "La direction, comptée dans le sens des aiguilles d’une montre à partir du nord : nord 0°, est 90°, sud 180°, ouest 270°.",
  refractionNote:
    "Le Soleil et la Lune sont montrés à leur position géométrique, sans la déviation de la lumière par l’air (réfraction) : près de l’horizon, ils paraissent en réalité environ un demi-degré plus haut.",
  legendObserver: "Point rouge sur la Terre : votre lieu d’observation",
  legendHorizon: "Sur la Terre : l’horizon avec les points cardinaux",
  legendGrid: "Sur la Terre : lignes à 30° et 60° de hauteur",
} satisfies OrreryCatalog;
