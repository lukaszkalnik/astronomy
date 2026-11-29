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
  sphereHint: "glisser pour tourner · arcs projetés",
  skyAxis: "AXE DU MONDE",
  insetTitle: "LOUPE SUR γ · FORME RÉELLE",

  controlsHeading: "Position sur l’orbite et lieu",
  orbitAria: "Orbite de la Terre autour du Soleil — glisser pour changer de saison",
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
  tiltText1:
    "L’axe de la Terre est incliné de <strong>ε = 23,44°</strong> par rapport au plan de son orbite – ε s’appelle l’obliquité – et garde sa direction dans l’espace pendant que la Terre tourne autour du Soleil. Ainsi, le point où le Soleil passe au zénith à midi se déplace au fil de l’année entre les tropiques. Dans le ciel, on le mesure par la <strong>déclinaison δ</strong> du Soleil : son angle au nord (positif) ou au sud de l’équateur céleste, le prolongement de l’équateur terrestre sur le ciel. On a alors <strong>sin δ = sin ε · sin λ</strong>, où λ est la longitude sur l’orbite : l’angle parcouru par la Terre sur son orbite depuis l’équinoxe de mars (à faire glisser dans la figure de l’orbite ci-dessus, où il est affiché comme λ).",
  tiltText2:
    "Dans le ciel, δ décale la course diurne parallèlement vers le nord ou vers le sud. Aux équinoxes (vers le 20 mars et le 23 septembre ; les points correspondants de l’orbite s’appellent équinoxe de mars et équinoxe de septembre), δ = 0 et le jour et la nuit ont partout la même durée. Aux solstices (vers le 21 juin et le 21 décembre), δ atteint ±23,44° – le jour le plus long et le plus court. La course reste un cercle autour de l’axe du monde – mais elle rencontre l’horizon à un autre endroit, et donc sous un autre angle.",
  angleHeading: "L’angle d’intersection",
  angleText1:
    "L’<strong>angle d’intersection γ</strong> est l’angle entre la course diurne et l’horizon au point de coucher ; la loupe dans la sphère céleste le montre agrandi. À l’équinoxe, la course est la plus raide : exactement <strong>90° − φ</strong>, où φ est la latitude (curseur ci-dessus). Vers les solstices, le point de coucher glisse vers le nord-ouest ou le sud-ouest, et l’angle s’aplatit. La position du point de coucher est donnée par <strong>A</strong> : l’angle le long de l’horizon depuis le point nord, en passant par l’ouest, jusqu’au point de coucher – exactement 90° à l’équinoxe. (L’azimut du coucher ci-dessus est compté depuis le nord en passant par l’est et vaut 360° − A.) On a donc :",
  angleText2:
    "Seule la composante verticale du mouvement fait passer le Soleil sous l’horizon. Le reste le pousse sur le côté, le long de l’horizon — du temps passé sans perdre de hauteur.",
  minutesHeading: "De l’angle aux minutes",
  minutesText1:
    "Le disque solaire mesure environ <strong>32′ = 0,533°</strong> (32 minutes d’arc). Un coucher dure le temps qu’il faut au Soleil pour perdre exactement cette hauteur. Ici, h est la hauteur du Soleil, son angle au-dessus de l’horizon, et t le temps ; dh/dt indique de combien de degrés par heure la hauteur diminue (ligne « Vitesse de descente dh/dt » ci-dessus). La Terre tourne de 15° par heure, ce qu’on note 15°/h :",
  minutesText2:
    "À l’équateur (φ = 0), cos φ = 1 – la course y est toujours presque verticale, et le coucher est court toute l’année. Près des cercles polaires (voir l’image de la Terre ci-dessus), sin γ tend vers zéro : le Soleil glisse le long de l’horizon au lieu de le traverser.",
  footer:
    "Toutes les valeurs sont purement géométriques, pour le centre du disque solaire, sur une Terre sphérique sans atmosphère. En pratique, le coucher dure un peu plus longtemps : la réfraction – la déviation de la lumière dans l’air – relève l’image du Soleil près de l’horizon d’un bon 0,5° et étire le disque verticalement. L’excentricité de l’orbite (l’orbite terrestre n’est pas un cercle exact, mais une ellipse légère) et l’altitude de l’observateur jouent aussi un rôle – mais elles ne changent pas l’ordre de grandeur.",
  skyEquator: "ÉQUATEUR CÉLESTE",
  skySelectedDay: "JOUR CHOISI",
  skyHorizon: "HORIZON",
  sphereCaption:
    "La sphère céleste est la sphère imaginaire qui vous entoure et sur laquelle nous voyons le Soleil et les étoiles ; le disque plat au milieu est votre horizon. L’axe du monde est le prolongement de l’axe de la Terre dans le ciel – tout le ciel semble tourner autour de lui une fois par jour. En turquoise : la course diurne du Soleil à l’équinoxe. Elle se trouve exactement sur l’équateur céleste, le prolongement de l’équateur terrestre dans le ciel. En rose : la course diurne le jour choisi. Le cadre en bas à droite montre sans déformation l’angle γ sous lequel la course coupe l’horizon.",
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
  skyAria:
    "Sphère céleste autour de vous, l’observateur, avec les courses diurnes du Soleil. Glissez pour tourner la vue ; le curseur de zoom en dessous recule jusqu’à la Terre entière dans l’espace.",
  zoomLabel: "Zoom",
  zoomEarth: "La Terre dans l’espace",
  zoomSky: "Votre ciel",
  earthAxis: "AXE DE LA TERRE",
  earthEquator: "ÉQUATEUR",
  earthYou: "VOUS",
  earthNight: "NUIT",
  earthSunlight: "LUMIÈRE DU SOLEIL",
  earthSphereNote: "SPHÈRE CÉLESTE SCHÉMATIQUE",
  zoomCaption:
    "En reculant (« La Terre dans l’espace ») : la petite sphère est posée sur la Terre là où vous vous trouvez (repère « VOUS », à la latitude φ). Votre horizon est le plan qui touche la Terre en ce point. L’axe du monde est parallèle à l’axe de la Terre, et l’équateur céleste parallèle au plan de l’équateur terrestre – c’est pourquoi l’axe du monde s’élève exactement de φ au-dessus de votre horizon. La lumière et l’ombre sont celles du jour choisi. L’image tourne avec la Terre ; ici, c’est donc la lumière du Soleil qui fait le tour de la Terre : dès que votre lieu passe du côté de la nuit, le Soleil se couche pour vous. La sphère céleste est dessinée bien trop petite – en réalité, elle est infiniment lointaine et la même pour tous les lieux de la Terre.",
  // Look at the sunset point (task 0032)
  faceSet: "Face au point de coucher",
  skyTangentPlane: "PLAN TANGENT",
  skyOnScreen: "À L’ÉCRAN {angle}°",
  skyOnScreenTrue: "À L’ÉCRAN {angle}° = γ",
  faceCaption:
    "Pourquoi l’angle au point de coucher n’a-t-il pas la même allure sur la sphère que dans la loupe ? L’angle d’intersection γ se trouve dans le <strong>plan tangent</strong> : le plan qui touche la sphère céleste au point de coucher. Quand vous faites tourner la sphère ou appuyez sur « Face au point de coucher », il apparaît sous la forme d’un carré clair. Vu de biais, ce carré devient un quadrilatère penché, et tout angle qu’il contient paraît déformé – plus grand ou plus petit que γ (valeur « À L’ÉCRAN » à côté de l’arc). Le bouton fait tourner la vue jusqu’à ce que vous regardiez, depuis le centre de la sphère, droit vers le point de coucher, comme lorsque vous suivez des yeux le Soleil qui se couche. Le carré redevient alors un carré, et l’angle à l’écran vaut exactement γ. La vue de l’horizon ci-dessous montre ce même regard : c’est pourquoi les courses diurnes y coupent l’horizon sous le vrai angle γ. (Le soleil rose y part en miroir vers la gauche, pour bien distinguer les deux.)",
  // Rotation and frame of reference (task 0033)
  spinPause: "Arrêter la rotation",
  spinPlay: "Reprendre la rotation",
  frameLabel: "Fixe dans l’image :",
  frameEarth: "Terre",
  frameSun: "Soleil",
  frameCaption:
    "Qu’est-ce qui reste immobile ? Un <strong>référentiel</strong> indique depuis où l’on décrit un mouvement. Avec « Fixe dans l’image : Terre » (comme décrit ci-dessus), la Terre reste immobile et la lumière du Soleil en fait le tour une fois par jour – c’est ainsi que nous le vivons depuis le sol. Avec « Soleil », la lumière reste fixe et la Terre tourne sur son axe une fois par jour ; votre lieu, avec votre horizon et votre petite sphère céleste, l’accompagne en suivant son parallèle. La lumière arrive alors toujours de la gauche, et l’axe de la Terre penche vers le Soleil ou à l’opposé selon la saison ; faire glisser vers le haut ou vers le bas fait basculer l’image autour de la direction des rayons du Soleil. Les deux décrivent le même mouvement, simplement vu d’ailleurs. Ce choix vaut pour la vue éloignée ; « Votre ciel » montre toujours la vue depuis l’endroit où vous vous trouvez. « Arrêter la rotation » interrompt la rotation quotidienne dans cette figure ; la course des deux soleils, plus bas, a son propre bouton.",
} satisfies SunsetCatalog;
