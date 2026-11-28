import type { SunsetCatalog } from "./index.ts";

/** Sunset page – French. Narrow no-break space (U+202F) before : ; ? ! and inside « ». */
export default {
  title:
    "L’inclinaison de la course du Soleil — pourquoi certains couchers de soleil durent plus longtemps",
  ogTitle: "Pourquoi certains couchers de soleil durent-ils plus longtemps que d’autres ?",
  description:
    "Pourquoi le Soleil se couche plus vite ou plus lentement selon la saison et la latitude – expliqué de façon interactive avec l’orbite terrestre, la sphère céleste et une vue de l’horizon.",

  back: "← La course de la Lune dans le ciel",
  eyebrow: "Mécanique orbitale · Course diurne · Rencontre avec l’horizon",
  heading: "Ce n’est pas le Soleil qui ralentit — <em>c’est sa course qui s’aplatit</em>",
  standfirst:
    "La Terre tourne à la même vitesse toute l’année. Ce qui change, c’est l’angle sous lequel la course diurne du Soleil coupe l’horizon. Faites avancer la Terre sur son orbite ci-dessous et observez comment cet angle évolue.",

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
    "L’axe de la Terre est incliné de <strong>ε = 23,44°</strong> par rapport au plan de son orbite et garde sa direction dans l’espace pendant que la Terre tourne autour du Soleil. Ainsi, le point où le Soleil passe au zénith se déplace au fil de l’année entre les tropiques : <strong>sin δ = sin ε · sin λ</strong>, où λ est la longitude sur l’orbite, comptée depuis l’équinoxe de mars.",
  tiltText2:
    "Dans le ciel, δ décale la course diurne parallèlement vers le nord ou vers le sud. La course reste un cercle autour de l’axe du monde — mais elle rencontre l’horizon à un autre endroit, et donc sous un autre angle.",
  angleHeading: "L’angle d’intersection",
  angleText1:
    "À l’équinoxe, la course est la plus raide : exactement <strong>90° − φ</strong>. Vers les solstices, le point de coucher glisse vers le nord-ouest ou le sud-ouest, et l’angle s’aplatit :",
  angleText2:
    "Seule la composante verticale du mouvement fait passer le Soleil sous l’horizon. Le reste le pousse sur le côté, le long de l’horizon — du temps passé sans perdre de hauteur.",
  minutesHeading: "De l’angle aux minutes",
  minutesText1:
    "Le disque solaire mesure environ <strong>32′ = 0,533°</strong>. Un coucher dure le temps qu’il faut au Soleil pour perdre exactement cette hauteur :",
  minutesText2:
    "À l’équateur (φ = 0), cos φ = 1 disparaît — la course y est toujours presque verticale, et le coucher est court toute l’année. Au-delà du cercle polaire, sin γ tend vers zéro : le Soleil glisse le long de l’horizon au lieu de le traverser.",
  footer:
    "Toutes les valeurs sont calculées de façon purement géométrique, pour le centre du disque solaire, sur une Terre sphérique sans atmosphère. En pratique, le coucher dure un peu plus longtemps : près de l’horizon, la réfraction relève l’image du Soleil d’un bon demi-degré et étire le disque verticalement. L’excentricité de l’orbite et l’altitude de l’observateur jouent aussi un rôle — mais elles ne changent pas l’ordre de grandeur.",
} satisfies SunsetCatalog;
