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
    "Le Soleil, la Terre et la Lune sont placés ici là où ils se trouvent vraiment au moment choisi. Faites avancer le temps : la Terre tourne sur elle-même, la Lune tourne autour de la Terre, et toutes deux font le tour du Soleil.",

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
  viewHintZoom: "Molette de la souris ou deux doigts : zoomer",
  viewHintKeys:
    "Au clavier, une fois l’image sélectionnée : les flèches tournent la vue, + et − zooment",
  viewHintPresets:
    "Boutons en bas de l’image : revenir à tout le système ou s’approcher de la Terre",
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
  statusText: "Cette explication est en construction. Prochaines étapes :",
  statusSurface: "La vue du ciel depuis un lieu sur la Terre.",
  statusExplain: "Des explications et des légendes pour ce que montre la maquette.",
} satisfies OrreryCatalog;
