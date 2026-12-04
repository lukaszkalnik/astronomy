import type { SunsetCatalog } from "./index.ts";

/** Sunset page – French. Narrow no-break space (U+202F) before : ; ? ! and inside « ». */
export default {
  title:
    "L’inclinaison de la course du Soleil — pourquoi certains couchers de soleil durent plus longtemps",
  ogTitle: "Pourquoi certains couchers de soleil durent-ils plus longtemps que d’autres ?",
  description:
    "Pourquoi le Soleil se couche plus vite ou plus lentement selon la saison et la latitude – expliqué de façon interactive avec l’orbite terrestre, la sphère céleste et une vue de l’horizon.",

  eyebrow: "Mécanique orbitale · Course diurne · Rencontre avec l’horizon",
  heading: "Ce n’est pas le Soleil qui ralentit — <em>c’est sa course qui s’aplatit</em>",
  standfirst:
    "La Terre tourne à la même vitesse toute l’année. Ce qui change, c’est l’angle sous lequel la course diurne du Soleil – l’arc qu’il décrit dans le ciel en une journée – coupe l’horizon. Faites tourner la Terre sur son orbite ci-dessous et regardez comment l’intersection change.",

  sphereHeading: "Une pente, deux chemins",
  sphereNotesHeading: "Ce que montre l’image",
  sphereHint: "curseur ou glisser sur le côté",
  skyAxis: "AXE DU MONDE",
  controlsHeading: "Position sur l’orbite et lieu",
  orbitAria:
    "Orbite de la Terre autour du Soleil — glisser ou utiliser les flèches pour changer de saison",
  orbitValue: "{date}, longitude sur l’orbite λ = {lam}°, déclinaison δ = {deg}°",
  orbitDeclination: "Déclinaison δ = {deg}°",
  marchEquinox: "Équinoxe de mars",
  juneSolstice: "Solstice de juin",
  septemberEquinox: "Équinoxe de septembre",
  decemberSolstice: "Solstice de décembre",
  latLabel: "Latitude φ",
  latValue: "{lat}° N",
  placeEquator: "Équateur",
  placeNewYork: "New York",
  placeStockholm: "Stockholm",
  placeTromso: "Tromsø",

  readoutHeading: "Coucher à l’horizon",
  rowEquinox: "Équinoxe · δ = 0°",
  rowSelected: "choix",
  rowGamma: "Inclinaison γ de la course (choisie)",
  rowRate: "Vitesse de descente dh/dt",
  rowAzimuth: "Azimut du coucher",
  unitMinutes: "min",
  unitDegPerHour: "°/h",
  unitAzimuth: "° (depuis le N)",
  minutes: "{value} min",
  factorLonger: "plus long qu’à l’équinoxe",
  factorSame: "identique — la course est ici la plus raide",
  factorNone: "pas de coucher dans cette configuration",
  warnMidnightSun:
    "Soleil de minuit : à cette latitude et avec cette déclinaison, le Soleil reste au-dessus de l’horizon — il ne se couche pas.",
  warnPolarNight:
    "Nuit polaire : à cette latitude et avec cette déclinaison, le Soleil ne monte pas au-dessus de l’horizon.",

  raceHeading: "Vue de l’horizon — la course des deux soleils",
  horizonScale: "Largeur de l’image ≈ {fov}° à l’horizon · disque solaire {disc}°",
  legendEquinoxPath: "Course à l’équinoxe",
  legendSelectedPath: "Course choisie",
  legendStart: "Les deux soleils partent au moment où leur bord supérieur touche l’horizon.",
  pause: "Pause",
  play: "Lecture",
  again: "Recommencer",

  skyEquator: "ÉQUATEUR CÉLESTE",
  skySelectedDay: "JOUR CHOISI",
  skyHorizon: "HORIZON",
  skyAriaNow: "{sky} Vue : {stage}. Latitude φ = {lat}, déclinaison δ = {deg}°.",
  horizonAria:
    "Vue de l’horizon : deux soleils commencent à se coucher au même moment. À l’équinoxe, le coucher dure {eq} min, le jour choisi {sel} min.",
  horizonAriaNoSunset:
    "Vue de l’horizon : à l’équinoxe, le coucher dure {eq} min ; le jour choisi, il n’y a pas de coucher de soleil.",
  skyAria:
    "Sphère céleste autour de vous, avec la course diurne du Soleil à l’équinoxe et le jour choisi, et des flèches au point de coucher. Le curseur « Caméra » en dessous mène de la vue de côté à votre propre regard.",
  // Structured explanations (task 0035)
  termTilt: "Obliquité ε",
  defTilt:
    "L’angle dont l’axe de la Terre est incliné par rapport à la perpendiculaire au plan de son orbite : 23,44°.",
  termDeclination: "Déclinaison δ",
  defDeclination: "L’angle du Soleil au nord (positif) ou au sud (négatif) de l’équateur céleste.",
  termOrbitLon: "Longitude sur l’orbite λ",
  defOrbitLon:
    "L’angle parcouru par la Terre sur son orbite depuis l’équinoxe de mars (à faire glisser dans la figure de l’orbite ci-dessus).",
  termLatitude: "Latitude φ",
  defLatitude: "Votre position au nord de l’équateur, en degrés (curseur ci-dessus).",
  termSetAngle: "Angle A",
  defSetAngle:
    "La position du point de coucher, comptée le long de l’horizon depuis le point nord en passant par l’ouest – exactement 90° à l’équinoxe. L’azimut du coucher ci-dessus est compté, lui, depuis le nord en passant par l’est et vaut 360° − A.",
  minutesText1:
    "Le disque solaire mesure environ <strong>32′ = 0,533°</strong> (32 minutes d’arc). Un coucher dure le temps qu’il faut au Soleil pour perdre exactement cette hauteur.",
  termHeight: "Hauteur h",
  defHeight: "L’angle du Soleil au-dessus de l’horizon ; t est le temps.",
  termRate: "Vitesse de descente dh/dt",
  defRate:
    "De combien de degrés par heure la hauteur diminue (ligne « Vitesse de descente dh/dt » ci-dessus).",
  termTurn: "15°/h",
  defTurn: "La vitesse de rotation de la Terre : 15° par heure.",
  accuracyHeading: "Quelle est la précision ?",
  accuracyText:
    "Toutes les valeurs sont purement géométriques : pour le centre du disque solaire, sur une Terre sphérique sans atmosphère. En pratique, le coucher dure un peu plus longtemps, à cause de :",
  accuracyRefraction:
    "<strong>La réfraction</strong>, la déviation de la lumière dans l’air : elle relève l’image du Soleil près de l’horizon d’un bon 0,5° et étire le disque verticalement.",
  accuracyEccentricity:
    "<strong>L’excentricité de l’orbite</strong> : l’orbite terrestre n’est pas un cercle exact, mais une ellipse légère.",
  accuracyObserver: "<strong>L’altitude de l’observateur</strong> au-dessus du sol ou de la mer.",
  accuracyTail: "Ces effets ne changent toutefois pas l’ordre de grandeur.",
  sphereLegendEquinox: "Course diurne à l’équinoxe, sur l’équateur céleste",
  sphereLegendSelected: "Course diurne le jour choisi",
  termsHeading: "Les termes de la figure",
  termSphere: "Sphère céleste",
  defSphere:
    "La sphère imaginaire qui vous entoure et sur laquelle nous voyons le Soleil et les étoiles. Elle est infiniment lointaine et la même pour tous les lieux de la Terre – la figure la dessine bien trop petite.",
  termHorizon: "Horizon",
  defHorizon: "Le disque plat au milieu : le plan qui touche la Terre là où vous vous trouvez.",
  termAxis: "Axe du monde",
  defAxis:
    "Le prolongement de l’axe de la Terre dans le ciel. Tout le ciel semble tourner autour de lui une fois par jour.",
  termCelestialEquator: "Équateur céleste",
  defCelestialEquator: "Le prolongement de l’équateur terrestre dans le ciel.",
  termDailyPath: "Course diurne",
  defDailyPath:
    "Le cercle que le Soleil décrit en un jour autour de l’axe du monde. Là où il coupe l’horizon, le Soleil se couche.",
  termGamma: "Angle d’intersection γ",
  defGamma: "L’angle sous lequel la course diurne coupe l’horizon au point de coucher.",
  // One slope, two paths (task 0049)
  skySlope: "PENTE 90° − φ = {deg}°",
  skyGamma: "γ = {deg}°",
  skyMidnightSun: "SOLEIL DE MINUIT : PAS DE COUCHER LE JOUR CHOISI",
  skyPolarNight: "NUIT POLAIRE : PAS DE LEVER LE JOUR CHOISI",
  viewLabel: "Caméra",
  viewFrom: "Côté",
  viewTo: "Votre regard",
  viewSide: "Vue de côté, le long de la ligne est-ouest",
  viewFly: "Vol vers vous, au centre",
  viewObserver: "Votre regard vers le coucher, avec des fenêtres",
  skyCaption:
    "Vues de côté, les deux courses diurnes ont la même pente : 90° − φ, où φ est votre latitude. À l’équinoxe, le Soleil descend tout droit le long de la ligne de plus grande pente là où il rencontre l’horizon. Les autres jours, il le croise plus au nord ou au sud, en biais par rapport à cette ligne – comme une route qui traverse une colline – et donc sous un angle plus faible.",
  legendDown: "Flèche vers le bas de la pente : perd de la hauteur",
  legendSide: "Flèche de côté : garde la même hauteur",
  legendWindow: "Fenêtre avec la ligne de visée et la trace du Soleil",
  curiousHeading: "Pour les curieux : les formules",
  curiousIntro: "Les nombres affichés découlent de trois formules. Leurs symboles signifient :",
  curiousDecl: "La déclinaison du Soleil le jour choisi :",
  curiousGamma: "L’angle d’intersection au point de coucher :",
  curiousRate: "La vitesse à laquelle la hauteur du Soleil y diminue :",
  termFallLine: "Ligne de plus grande pente",
  defFallLine:
    "Le chemin le plus raide vers le bas sur une surface inclinée – celui que suivrait l’eau. Toutes les courses diurnes sont dans des plans de même pente et partagent cette ligne.",
  termWindow: "Fenêtre",
  defWindow:
    "Une vitre imaginaire entre vous et le point de coucher. La ligne de visée de votre œil au Soleil y dessine la course telle que vous la voyez – avec le véritable angle γ.",
  stagesHeading: "Les trois vues",
  stageSideItem:
    "<strong>De côté</strong>, vous regardez le long de la ligne est-ouest. Chaque course diurne est un cercle autour de l’axe du monde ; d’ici, les deux cercles sont des traits de même pente.",
  stageFlyItem:
    "<strong>Le vol :</strong> la caméra se rapproche de vous, au centre. Les plans des courses diurnes apparaissent comme des disques pâles, leur ligne de plus grande pente en tirets.",
  stageObserverItem:
    "<strong>Votre regard :</strong> placé juste derrière vous-même, vous regardez à travers une fenêtre vers chaque point de coucher. Quand le Soleil descend, la ligne de visée dessine sa course sur la vitre, qui rejoint l’horizon sous l’angle γ.",
  whyHeading: "Pourquoi le coucher dure-t-il alors plus longtemps ?",
  whyText:
    "La Terre tourne toujours à la même vitesse, donc le Soleil avance régulièrement sur son cercle. À l’équinoxe, tout ce mouvement descend la pente au niveau de l’horizon. Les autres jours, une partie va de côté : cela prend du temps sans que le Soleil perde de hauteur. Son disque met donc plus longtemps à disparaître entièrement sous l’horizon.",
  seasonText:
    "Pourquoi la course diurne se déplace vers le nord et le sud au fil de l’année, le montre le",
  seasonLink: "modèle 3D du Soleil, de la Terre et de la Lune.",
} satisfies SunsetCatalog;
