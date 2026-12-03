import type { OrreryCatalog } from "./index.ts";

/** 3D model of Sun, Earth and Moon (orrery) – French. Narrow no-break space (U+202F) before : ; ? ! and inside « ». */
export default {
  title: "Soleil, Terre et Lune en 3D",
  ogTitle: "Le Soleil, la Terre et la Lune en maquette 3D",
  description:
    "Une maquette 3D du Soleil, de la Terre et de la Lune à leurs vraies positions : faites avancer le temps et regardez passer les jours, les mois et l’année.",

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
    "Pas à l’échelle – agrandis par rapport à la distance Soleil–Terre : Soleil ×{sun}, Terre et Lune ×{body}, distance Terre–Lune ×{distance}",
  scaleTrue: "À l’échelle",
  noWebgl:
    "Votre navigateur ne peut pas afficher ici de graphismes 3D (WebGL). L’accélération matérielle est peut-être désactivée – la maquette devrait s’afficher dans un autre navigateur ou sur un autre appareil.",
  noWebglOthers: "Ces explications fonctionnent sans graphismes 3D :",

  legendHeading: "Ce que montrent les lignes",
  legendEarthOrbit:
    "Orbite de la Terre autour du Soleil (trait plein). De près, on n’en voit que la partie proche de la Terre – plus loin, elle s’estompe.",
  legendMoonOrbit: "Orbite de la Lune autour de la Terre (tirets)",
  legendAxis:
    "Axe de la Terre : la ligne qui passe par les pôles Nord et Sud et autour de laquelle la Terre tourne",

  viewHeading: "Vue",
  viewHelpHeading: "Comment déplacer la vue",
  viewSystem: "Tout le système",
  viewEarth: "La Terre de près",
  viewHintDrag: "Faire glisser (souris ou doigt) : tourner et incliner la vue",
  viewHintKeys:
    "Au clavier, une fois l’image sélectionnée : les flèches tournent la vue (sur la Terre : regarder autour de soi), + et − zooment",
  viewHintPresets:
    "Boutons en bas de l’image : tout le système, la Terre de près, ou se tenir sur la Terre à votre lieu d’observation",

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
  phaseShortWaxing: "croissante",
  phaseShortWaning: "décroissante",
  phaseIconAria: "{phase}, éclairée à {percent}",

  // Surface view (task 0029)
  viewSurface: "Se tenir sur la Terre",
  enlargeSky: "Toujours agrandir le Soleil et la Lune",
  viewHintSurface:
    "Sur la Terre : faites glisser pour regarder autour de vous, zoomez pour voir plus ou moins de ciel. Continuez à dézoomer franchement pour décoller et remonter dans l’espace ; un petit dézoom vous laisse au sol.",
  viewHintWide:
    "Dézoomé au maximum, vous voyez plus de la moitié de l’horizon – par exemple de l’est au sud jusqu’à l’ouest –, comme à travers un objectif fisheye. C’est pourquoi l’horizon paraît courbé quand vous regardez vers le haut ; en réalité, il est droit.",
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

  // Header, view help (final texts, task 0030)
  eyebrow: "Maquette 3D",
  viewHintZoom:
    "Molette de la souris sur la figure ou deux doigts : zoomer – tout près de la Terre, on descend jusqu’au sol. À côté de la figure, la molette fait défiler la page comme d’habitude.",

  // Labels in the figure, things to try, what the model shows (task 0030)
  labelSun: "Soleil",
  labelEarth: "Terre",
  labelMoon: "Lune",
  labelAxis: "Axe de la Terre",
  labelEarthOrbit: "Orbite de la Terre (écliptique)",
  labelMoonOrbit: "Orbite de la Lune",
  labelTerminator: "Limite jour-nuit",
  labelObserver: "Votre lieu",
  tryHeading: "À essayer",
  tryIntro:
    "Chaque bouton choisit une vue et une vitesse, puis fait avancer le temps. Vous pouvez l’arrêter à tout moment avec « Arrêter le temps ».",
  tryDayHeading: "Un jour : la Terre tourne",
  tryDayText:
    "La Terre fait un tour sur elle-même en 24 heures. Vue de côté, la limite jour-nuit traverse la Terre. Quand votre lieu – le point rouge – franchit cette limite vers le jour, le Soleil se lève pour vous ; quand il passe du côté de la nuit, le Soleil se couche.",
  tryDaySpace: "Voir depuis l’espace",
  tryDayGround: "Voir depuis le sol",
  tryMonthHeading: "Un mois : les phases de la Lune",
  tryMonthText:
    "La Lune fait le tour de la Terre en un mois environ. Vu d’en haut, on le voit bien : la moitié de la Lune tournée vers le Soleil est toujours éclairée. Depuis la Terre, nous voyons plus ou moins de cette moitié éclairée selon la position de la Lune – ce sont les phases de la Lune. La phase est aussi indiquée sous la figure.",
  tryMonthButton: "Voir l’orbite de la Lune d’en haut",
  tryYearHeading: "Un an : les saisons",
  tryYearText:
    "L’axe de la Terre est incliné et pointe toute l’année dans la même direction de l’espace. En juin, l’hémisphère Nord est donc incliné vers le Soleil – c’est l’été là-bas –, en décembre c’est l’hémisphère Sud.",
  tryYearButton: "Voir une année",
  tryYearLink: "Coucher de soleil : pourquoi sa durée change avec les saisons",
  tryNodesHeading: "18,6 ans : l’orbite de la Lune tourne",
  tryNodesText:
    "L’orbite de la Lune est inclinée d’environ 5° par rapport à celle de la Terre. Ses deux nœuds (voir plus bas) en font le tour complet en 18,6 ans – c’est pourquoi la Lune monte plus haut dans le ciel certaines années que d’autres. L’inclinaison n’est pas exagérée dans la maquette, elle est donc faible : le bouton montre la Terre presque exactement de profil.",
  tryNodesButton: "Voir 18,6 ans",
  tryNodesLink: "Course de la Lune : jusqu’où la Lune monte pendant ces années",
  seeHeading: "Ce que montre la maquette",
  termsSceneHeading: "Les termes de la figure",
  termEcliptic: "Écliptique",
  termEclipticDef:
    "Le plan dans lequel la Terre tourne autour du Soleil (dans la figure : l’orbite de la Terre). Vu de la Terre, le Soleil se déplace le long de l’écliptique à travers les constellations au fil de l’année.",
  termAxis: "Axe de la Terre",
  termAxisDef:
    "La ligne imaginaire passant par les pôles Nord et Sud, autour de laquelle la Terre tourne une fois par jour. Il est incliné d’environ 23,4° par rapport à la perpendiculaire à l’écliptique et pointe toujours dans la même direction, vers l’étoile Polaire.",
  termTerminator: "Limite jour-nuit (terminateur)",
  termTerminatorDef:
    "La ligne qui sépare la moitié de la Terre (ou de la Lune) éclairée par le Soleil de la moitié sombre. Qui s’y trouve voit le Soleil se lever ou se coucher.",
  termMoonOrbit: "Orbite de la Lune",
  termMoonOrbitDef:
    "La Lune fait le tour de la Terre en 27,3 jours environ. Il lui faut environ 29,5 jours pour montrer de nouveau la même phase, car entre-temps la Terre a avancé sur son orbite autour du Soleil.",
  termNodes: "Nœuds",
  termNodesDef:
    "Les deux points où l’orbite de la Lune traverse le plan de l’écliptique. Une éclipse de Soleil ou de Lune n’a lieu que si la nouvelle lune ou la pleine lune tombe près d’un nœud.",
  termPhase: "Phase de la Lune",
  termPhaseDef:
    "La part de la moitié éclairée de la Lune que nous voyons depuis la Terre : de la nouvelle lune (rien) à la pleine lune (tout), en passant par les quartiers.",
  termStars: "Étoiles",
  termStarsDef:
    "Depuis le sol, la nuit, vous voyez la centaine d’étoiles les plus brillantes, dont Orion, la Grande Ourse, Cassiopée et la Croix du Sud. Au crépuscule, les plus brillantes apparaissent en premier. Leur position dans le ciel est exacte.",
  // Planets (task 0037)
  planetMercury: "Mercure",
  planetVenus: "Vénus",
  planetMars: "Mars",
  planetJupiter: "Jupiter",
  planetSaturn: "Saturne",
  readoutPlanets: "Planètes",
  planetsAbove: "au-dessus de l’horizon : {list}",
  planetsNone: "aucune au-dessus de l’horizon",
  viewAriaPlanets: {
    one: "La planète {list} brille dans le ciel.",
    other: "Les planètes {list} brillent dans le ciel.",
  },
  termPlanets: "Planètes",
  termPlanetsDef:
    "Mercure, Vénus, Mars, Jupiter et Saturne se voient à l’œil nu. Elles ne brillent pas par elles-mêmes mais dans la lumière du Soleil, et passent lentement devant les étoiles, le long de l’écliptique. Après la Lune, Vénus et Jupiter sont souvent les points les plus brillants du ciel nocturne.",
  scaleHeading: "Pourquoi la maquette n’est pas à l’échelle",
  scaleText:
    "En réalité, le Soleil est 109 fois plus large que la Terre et se trouve à 150 millions de km d’elle. La Lune est à 384 000 km, environ 30 diamètres terrestres. Vues de loin, la Terre et la Lune seraient trop petites pour être visibles, et toute l’orbite de la Lune serait plus petite que le Soleil.",
  scaleEnlarged:
    "Vus de loin, le Soleil, la Terre et la Lune sont dessinés agrandis, et la Lune plus loin de la Terre. L’étiquette en haut à gauche de la figure indique les facteurs. Les facteurs se rapportent à la distance Soleil–Terre, qui est toujours exacte : « Soleil ×25 » signifie que le Soleil est dessiné 25 fois plus grand qu’il ne le serait vraiment à cette distance.",
  scaleCloser:
    "Plus vous vous approchez de la Terre, plus les facteurs diminuent. Près de la Terre, toutes les tailles sont réelles.",
  scaleGround:
    "Au sol, la vue large montre le Soleil et la Lune agrandis, pour que vous puissiez voir la phase de la Lune. Zoomez : tous deux reprennent leur taille réelle, environ un demi-degré. Avec « Toujours agrandir le Soleil et la Lune », ils restent au moins cinq fois plus grands quand vous zoomez.",
  scaleDirections:
    "Les directions sont toujours exactes, et la Terre est toujours à sa vraie distance du Soleil.",
  scalePhase:
    "Comme la Lune est dessinée plus loin quand on la regarde de loin, la lumière du Soleil l’éclaire un peu autrement dans la figure qu’en réalité : autour des quartiers, sa limite jour-nuit peut être inclinée jusqu’à 13° environ. La phase de la Lune indiquée sous la figure est toujours la vraie.",
  speedHeading: "Pourquoi la Terre tourne bizarrement à grande vitesse",
  speedText:
    "À « 1 semaine » et « 30 jours par seconde », la Terre fait 7 à 30 tours par seconde – plus souvent que l’écran n’affiche de nouvelles images. Sa rotation paraît alors aléatoire, voire à l’envers, comme les roues d’une diligence au cinéma.",
} satisfies OrreryCatalog;
