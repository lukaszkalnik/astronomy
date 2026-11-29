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

  sphereHeading: "Sphère céleste",
  sphereNotesHeading: "La sphère céleste expliquée",
  sphereHint: "glisser ou flèches pour tourner · arcs projetés",
  skyAxis: "AXE DU MONDE",
  insetTitle: "LOUPE SUR γ · FORME RÉELLE",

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
  placeCologne: "Cologne",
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

  tiltHeading: "D’où vient l’inclinaison",
  angleHeading: "L’angle d’intersection",
  angleText2:
    "Seule la composante verticale du mouvement fait passer le Soleil sous l’horizon. Le reste le pousse sur le côté, le long de l’horizon — du temps passé sans perdre de hauteur.",
  minutesHeading: "De l’angle aux minutes",
  minutesText2:
    "À l’équateur (φ = 0), cos φ = 1 – la course y est toujours presque verticale, et le coucher est court toute l’année. Près des cercles polaires (voir l’image de la Terre ci-dessus), sin γ tend vers zéro : le Soleil glisse le long de l’horizon au lieu de le traverser.",
  skyEquator: "ÉQUATEUR CÉLESTE",
  skySelectedDay: "JOUR CHOISI",
  skyHorizon: "HORIZON",
  earthFigAria:
    "La Terre au solstice de juin, vue de côté : l’axe est incliné de ε = 23,44° vers le Soleil, et la lumière frappe le tropique du Cancer à la verticale.",
  earthFigSunlight: "Lumière du Soleil",
  earthFigAxis: "Axe de la Terre",
  earthFigPolarCircle: "Cercle arctique 66,56° N",
  earthFigTropicNorth: "Tropique du Cancer 23,44° N",
  earthFigEquator: "Équateur 0°",
  earthFigTropicSouth: "Tropique du Capricorne 23,44° S",
  earthFigPolarCircleSouth: "Cercle antarctique 66,56° S",
  earthFigCaption:
    "La Terre vers le 21 juin, vue de côté ; la moitié droite est dans la nuit. Comme l’axe est incliné de ε, le Soleil passe à midi juste à la verticale du tropique du Cancer, et vers le 21 décembre à la verticale du tropique du Capricorne. C’est pourquoi les tropiques se trouvent à 23,44° de latitude. Au nord du cercle arctique (66,56° = 90° − 23,44°), le Soleil ne se couche pas du tout ce jour-là.",

  // Zoom from the Earth in space (task 0031)
  skyAriaNow: "{sky} Affiché : latitude φ = {lat}, déclinaison δ = {deg}°.",
  horizonAria:
    "Vue de l’horizon : deux soleils commencent à se coucher au même moment. À l’équinoxe, le coucher dure {eq} min, le jour choisi {sel} min.",
  horizonAriaNoSunset:
    "Vue de l’horizon : à l’équinoxe, le coucher dure {eq} min ; le jour choisi, il n’y a pas de coucher de soleil.",
  skyAria:
    "Sphère céleste autour de vous, l’observateur, avec les courses diurnes du Soleil. Glissez ou utilisez les flèches du clavier pour tourner la vue ; le curseur de zoom en dessous recule jusqu’à la Terre entière dans l’espace.",
  zoomLabel: "Zoom",
  zoomEarth: "La Terre dans l’espace",
  zoomSky: "Votre ciel",
  earthAxis: "AXE DE LA TERRE",
  earthEquator: "ÉQUATEUR",
  earthYou: "VOUS",
  earthNight: "NUIT",
  earthSunlight: "LUMIÈRE DU SOLEIL",
  earthSphereNote: "SPHÈRE CÉLESTE SCHÉMATIQUE",
  // Look at the sunset point (task 0032)
  faceSet: "Face au point de coucher",
  skyTangentPlane: "PLAN TANGENT",
  skyOnScreen: "À L’ÉCRAN {angle}°",
  skyOnScreenTrue: "À L’ÉCRAN {angle}° = γ",
  // Rotation and frame of reference (task 0033)
  spinPause: "Arrêter la rotation",
  spinPlay: "Reprendre la rotation",
  frameLabel: "Fixe dans l’image :",
  frameEarth: "Terre",
  frameSun: "Soleil",
  // Structured explanations (task 0035)
  proseHeading: "Le calcul en détail",
  tiltText1:
    "L’axe de la Terre est incliné par rapport au plan de son orbite et garde sa direction dans l’espace pendant que la Terre tourne autour du Soleil. Ainsi, le point où le Soleil passe au zénith à midi va et vient au fil de l’année entre les tropiques.",
  termTilt: "Obliquité ε",
  defTilt:
    "L’angle dont l’axe de la Terre est incliné par rapport à la perpendiculaire au plan de son orbite : 23,44°.",
  termDeclination: "Déclinaison δ",
  defDeclination: "L’angle du Soleil au nord (positif) ou au sud (négatif) de l’équateur céleste.",
  termOrbitLon: "Longitude sur l’orbite λ",
  defOrbitLon:
    "L’angle parcouru par la Terre sur son orbite depuis l’équinoxe de mars (à faire glisser dans la figure de l’orbite ci-dessus).",
  formulaIntro: "On a alors :",
  tiltText2: "Dans le ciel, δ décale la course diurne parallèlement vers le nord ou vers le sud :",
  tiltEquinoxItem:
    "<strong>Équinoxes</strong> (vers le 20 mars et le 23 septembre) : δ = 0, le jour et la nuit ont partout la même durée. Les points correspondants de l’orbite s’appellent équinoxe de mars et équinoxe de septembre.",
  tiltSolsticeItem:
    "<strong>Solstices</strong> (vers le 21 juin et le 21 décembre) : δ = ±23,44°, le jour le plus long et le jour le plus court.",
  tiltText3:
    "La course reste un cercle autour de l’axe du monde – mais elle rencontre l’horizon à un autre endroit, et donc sous un autre angle.",
  angleText1:
    "L’<strong>angle d’intersection γ</strong> est l’angle entre la course diurne et l’horizon au point de coucher ; la loupe dans la sphère céleste le montre agrandi. À l’équinoxe, la course est la plus raide, exactement 90° − φ. Vers les solstices, le point de coucher glisse vers le nord-ouest ou le sud-ouest, et l’angle s’aplatit.",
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
  sphereLegendInset: "Cadre en bas à droite : l’angle γ sans déformation",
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
  termTangentPlane: "Plan tangent",
  defTangentPlane:
    "Le plan qui touche la sphère céleste au point de coucher ; un carré clair dans la figure. L’angle γ s’y trouve.",
  termFrame: "Référentiel",
  defFrame: "Indique depuis où l’on décrit un mouvement – donc ce qui reste immobile dans l’image.",
  zoomHeading: "Que montre « La Terre dans l’espace » ?",
  zoomText1:
    "En reculant, la petite sphère est posée sur la Terre là où vous vous trouvez (repère « VOUS », à la latitude φ). L’axe du monde est parallèle à l’axe de la Terre, et l’équateur céleste parallèle au plan de l’équateur terrestre. C’est pourquoi l’axe du monde s’élève exactement de φ au-dessus de votre horizon.",
  zoomText2:
    "La lumière et l’ombre sont celles du jour choisi. Dès que votre lieu passe du côté de la nuit, le Soleil se couche pour vous.",
  faceHeading: "Pourquoi l’angle paraît-il déformé ?",
  faceText1:
    "L’angle d’intersection γ se trouve dans le plan tangent. Celui-ci apparaît sous la forme d’un carré clair quand vous faites tourner la sphère ou appuyez sur « Face au point de coucher ». Vu de biais, ce carré devient un quadrilatère penché, et tout angle qu’il contient paraît plus grand ou plus petit que γ (valeur « À L’ÉCRAN » à côté de l’arc).",
  faceText2:
    "Le bouton « Face au point de coucher » fait tourner la vue jusqu’à ce que vous regardiez, depuis le centre de la sphère, droit vers le point de coucher – comme lorsque vous suivez des yeux le Soleil qui se couche. Le carré redevient alors un carré, et l’angle à l’écran vaut exactement γ.",
  faceText3:
    "La vue de l’horizon ci-dessous montre ce même regard : c’est pourquoi les courses diurnes y coupent l’horizon sous le vrai angle γ. (Le soleil rose y part en miroir vers la gauche, pour bien distinguer les deux.)",
  frameHeading: "Qu’est-ce qui reste immobile ?",
  frameEarthItem:
    "<strong>Fixe dans l’image : Terre</strong> – la Terre reste immobile, et la lumière du Soleil en fait le tour une fois par jour. C’est ainsi que nous le vivons depuis le sol.",
  frameSunItem:
    "<strong>Fixe dans l’image : Soleil</strong> – la lumière arrive toujours de la gauche, et la Terre tourne une fois par jour sur son axe, qui penche vers le Soleil ou à l’opposé selon la saison. Votre lieu, avec son horizon et sa petite sphère céleste, l’accompagne en suivant son parallèle. Faire glisser vers le haut ou vers le bas fait basculer l’image autour de la direction des rayons du Soleil.",
  frameText:
    "Les deux décrivent le même mouvement, simplement vu d’ailleurs. Ce choix vaut pour la vue éloignée ; « Votre ciel » montre toujours la vue depuis l’endroit où vous vous trouvez.",
  spinText:
    "« Arrêter la rotation » interrompt la rotation quotidienne dans cette figure ; la course des deux soleils, plus bas, a son propre bouton.",
} satisfies SunsetCatalog;
