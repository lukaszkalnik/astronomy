/**
 * Sunset page (Sonnenuntergang) – German source catalog. Messages may contain
 * `<strong>`/`<em>` (see ../rich.ts) and `{name}` placeholders. Formulas are
 * language-neutral and stay in the page template (`translate="no"`).
 */
export default {
  // Head
  title: "Die Neigung der Tagesbahn — warum Sonnenuntergänge unterschiedlich lange dauern",
  ogTitle: "Warum dauern Sonnenuntergänge unterschiedlich lange?",
  description:
    "Warum der Sonnenuntergang je nach Jahreszeit und Breitengrad schneller oder langsamer geht – interaktiv erklärt mit Erdbahn, Himmelskugel und Horizontblick.",

  // Header
  eyebrow: "Orbitalmechanik · Tagesbahn · Horizontschnitt",
  heading: "Nicht die Sonne wird langsamer — <em>die Bahn wird flacher</em>",
  standfirst:
    "Die Erde dreht sich das ganze Jahr über gleich schnell. Was sich ändert, ist der Winkel, in dem die Tagesbahn der Sonne – der Bogen, den sie an einem Tag über den Himmel zieht – den Horizont schneidet. Dreh unten an der Erdbahn und schau zu, wie sich der Schnitt verändert.",

  // Celestial sphere
  sphereHeading: "Himmelskugel",
  sphereNotesHeading: "Die Himmelskugel erklärt",
  sphereHint: "ziehen oder Pfeiltasten zum Drehen · Bögen projiziert",
  /** Canvas labels (drawn in capitals in a small monospace font). */
  skyAxis: "HIMMELSACHSE",
  insetTitle: "WINKELLUPE γ · WAHRE GESTALT",

  // Orbit and location
  controlsHeading: "Bahnposition & Standort",
  orbitAria: "Erdbahn um die Sonne — ziehen oder Pfeiltasten ändern die Jahreszeit",
  orbitValue: "{date}, Bahnlänge λ = {lam}°, Deklination δ = {deg}°",
  orbitDeclination: "Deklination δ = {deg}°",
  marchEquinox: "Frühlingspunkt",
  juneSolstice: "Sommersonnenwende",
  septemberEquinox: "Herbstpunkt",
  decemberSolstice: "Wintersonnenwende",
  latLabel: "Geografische Breite φ",
  latValue: "{lat}° N",
  placeEquator: "Äquator",
  placeNewYork: "New York",
  placeCologne: "Köln",
  placeStockholm: "Stockholm",
  placeTromso: "Tromsø",

  // Readout
  readoutHeading: "Untergang am Horizont",
  rowEquinox: "Tagundnachtgleiche · δ = 0°",
  rowSelected: "gewählt",
  rowGamma: "Bahnneigung γ (gewählt)",
  rowRate: "Höhenrate dh/dt",
  rowAzimuth: "Untergangsazimut",
  unitMinutes: "min",
  unitDegPerHour: "°/h",
  unitAzimuth: "° (ab N)",
  /** Duration with unit, e.g. on the race clock. */
  minutes: "{value} min",
  factorLonger: "länger als zur Tagundnachtgleiche",
  factorSame: "identisch — die Bahn steht hier am steilsten",
  factorNone: "kein Untergang bei dieser Konstellation",
  warnMidnightSun:
    "Mitternachtssonne: Bei dieser Breite und Deklination bleibt die Sonne über dem Horizont — es gibt keinen Untergang.",
  warnPolarNight:
    "Polarnacht: Die Sonne kommt bei dieser Breite und Deklination nicht über den Horizont.",

  // Race
  raceHeading: "Horizontblick — das Rennen der beiden Sonnen",
  horizonScale: "Bildbreite ≈ {fov}° am Horizont · Sonnenscheibe {disc}°",
  legendEquinoxPath: "Bahn zur Tagundnachtgleiche",
  legendSelectedPath: "gewählte Bahn",
  legendStart: "Beide Sonnen starten in dem Moment, in dem der Oberrand den Horizont berührt.",
  pause: "Pause",
  play: "Abspielen",
  again: "Von vorn",

  // Prose
  proseHeading: "Die Rechnung dahinter",
  tiltHeading: "Woher die Neigung kommt",
  tiltText1:
    "Die Erdachse steht schief zur Bahnebene und behält ihre Richtung im Raum bei, während die Erde um die Sonne läuft. Dadurch wandert der Punkt, über dem die Sonne mittags senkrecht steht, im Jahresrhythmus zwischen den Wendekreisen hin und her.",
  termTilt: "Achsneigung ε",
  defTilt:
    "Der Winkel, um den die Erdachse gegen die Senkrechte auf der Bahnebene gekippt ist: 23,44°.",
  termDeclination: "Deklination δ",
  defDeclination:
    "Der Winkel der Sonne nördlich (positiv) oder südlich (negativ) des Himmelsäquators.",
  termOrbitLon: "Bahnlänge λ",
  defOrbitLon:
    "Der Winkel, um den die Erde seit dem Frühlingspunkt auf ihrer Bahn weitergelaufen ist (in der Erdbahn-Grafik oben ziehbar).",
  formulaIntro: "Damit gilt:",
  tiltText2: "Am Himmel verschiebt δ die Tagesbahn parallel nach Norden oder Süden:",
  tiltEquinoxItem:
    "<strong>Tagundnachtgleiche</strong> (um den 20. März und 23. September): δ = 0, Tag und Nacht sind überall gleich lang. Die zugehörigen Stellen der Erdbahn heißen Frühlings- und Herbstpunkt.",
  tiltSolsticeItem:
    "<strong>Sonnenwenden</strong> (um den 21. Juni und 21. Dezember): δ = ±23,44°, längster und kürzester Tag.",
  tiltText3:
    "Die Bahn bleibt ein Kreis um die Himmelsachse – aber sie trifft den Horizont an einer anderen Stelle und damit in einem anderen Winkel.",
  angleHeading: "Der Schnittwinkel",
  angleText1:
    "Der <strong>Schnittwinkel γ</strong> ist der Winkel zwischen der Tagesbahn und dem Horizont im Untergangspunkt; die Winkellupe in der Himmelskugel zeigt ihn vergrößert. Zur Tagundnachtgleiche steht die Bahn am steilsten, genau 90° − φ. Zu den Sonnenwenden rutscht der Untergangspunkt nach Nordwest bzw. Südwest, und der Winkel wird flacher.",
  termLatitude: "Geografische Breite φ",
  defLatitude: "Wie weit nördlich des Äquators du stehst (Regler oben).",
  termSetAngle: "Winkel A",
  defSetAngle:
    "Wo der Untergangspunkt liegt: entlang des Horizonts vom Nordpunkt über Westen gezählt, zur Tagundnachtgleiche genau 90°. Der Untergangsazimut oben wird dagegen von Norden über Osten gezählt und ist 360° − A.",
  angleText2:
    "Nur der senkrechte Anteil der Bahnbewegung bringt die Sonne unter den Horizont. Der Rest schiebt sie seitlich am Horizont entlang — verbrauchte Zeit ohne Höhenverlust.",
  minutesHeading: "Von Winkel zu Minuten",
  minutesText1:
    "Die Sonnenscheibe misst rund <strong>32′ = 0,533°</strong> (32 Bogenminuten). Ein Untergang dauert so lange, wie die Sonne braucht, um genau diesen Betrag an Höhe zu verlieren.",
  termHeight: "Höhe h",
  defHeight: "Der Winkel der Sonne über dem Horizont; t ist die Zeit.",
  termRate: "Höhenrate dh/dt",
  defRate: "Um wie viel Grad pro Stunde die Höhe sinkt (Zeile „Höhenrate dh/dt“ oben).",
  termTurn: "15°/h",
  defTurn: "So schnell dreht sich die Erde: 15° pro Stunde.",
  minutesText2:
    "Am Äquator (φ = 0) ist cos φ = 1 – die Bahn steht dort immer fast senkrecht, und der Untergang ist ganzjährig kurz. In der Nähe der Polarkreise (im Erdbild oben) geht sin γ gegen null: Die Sonne schleift am Horizont entlang, statt ihn zu durchstoßen.",
  accuracyHeading: "Wie genau ist das?",
  accuracyText:
    "Alle Werte sind rein geometrisch gerechnet: für den Mittelpunkt der Sonnenscheibe, auf einer Kugelerde ohne Atmosphäre. In der Praxis dauert der Untergang etwas länger. Das liegt an:",
  accuracyRefraction:
    "<strong>Refraktion</strong>, der Brechung des Lichts in der Luft: Sie hebt das Sonnenbild nahe dem Horizont um gut 0,5° an und streckt die Scheibe vertikal.",
  accuracyEccentricity:
    "<strong>Bahnexzentrizität</strong>: Die Erdbahn ist kein genauer Kreis, sondern leicht elliptisch.",
  accuracyObserver: "<strong>Höhe des Beobachters</strong> über dem Boden oder dem Meer.",
  accuracyTail: "Diese Effekte ändern die Größenordnung aber nicht.",

  // Explanations (task 0023)
  skyEquator: "HIMMELSÄQUATOR",
  skySelectedDay: "GEWÄHLTER TAG",
  skyHorizon: "HORIZONT",
  sphereLegendEquinox: "Tagesbahn zur Tagundnachtgleiche, auf dem Himmelsäquator",
  sphereLegendSelected: "Tagesbahn am gewählten Tag",
  sphereLegendInset: "Kasten unten rechts: der Winkel γ unverzerrt",
  termsHeading: "Begriffe im Bild",
  termSphere: "Himmelskugel",
  defSphere:
    "Die gedachte Kugel um dich herum, auf der wir Sonne und Sterne sehen. Sie ist unendlich weit weg und für alle Orte der Erde dieselbe – im Bild ist sie viel zu klein gezeichnet.",
  termHorizon: "Horizont",
  defHorizon:
    "Die flache Scheibe in der Mitte: die Ebene, die die Erde dort berührt, wo du stehst.",
  termAxis: "Himmelsachse",
  defAxis:
    "Die verlängerte Erdachse. Um sie scheint sich der ganze Himmel einmal am Tag zu drehen.",
  termCelestialEquator: "Himmelsäquator",
  defCelestialEquator: "Der an den Himmel verlängerte Erdäquator.",
  termDailyPath: "Tagesbahn",
  defDailyPath:
    "Der Kreis, den die Sonne an einem Tag um die Himmelsachse zieht. Wo er den Horizont schneidet, geht sie unter.",
  termGamma: "Schnittwinkel γ",
  defGamma: "Der Winkel, unter dem die Tagesbahn den Horizont im Untergangspunkt schneidet.",
  termTangentPlane: "Berührebene",
  defTangentPlane:
    "Die Ebene, die die Himmelskugel im Untergangspunkt berührt; im Bild ein helles Quadrat. In ihr liegt der Winkel γ.",
  termFrame: "Bezugssystem",
  defFrame: "Legt fest, von wo aus man eine Bewegung beschreibt – also was im Bild stillsteht.",
  earthFigAria:
    "Die Erde zur Junisonnenwende von der Seite: Die Achse ist um ε = 23,44° zur Sonne geneigt, das Sonnenlicht trifft senkrecht auf den nördlichen Wendekreis.",
  earthFigSunlight: "Sonnenlicht",
  earthFigAxis: "Erdachse",
  earthFigPolarCircle: "Polarkreis 66,56° N",
  earthFigTropicNorth: "Wendekreis 23,44° N",
  earthFigEquator: "Äquator 0°",
  earthFigTropicSouth: "Wendekreis 23,44° S",
  earthFigPolarCircleSouth: "Polarkreis 66,56° S",
  earthFigCaption:
    "Die Erde um den 21. Juni, von der Seite gesehen; rechts ist Nacht. Weil die Achse um ε geneigt ist, steht die Sonne mittags senkrecht über dem nördlichen Wendekreis, um den 21. Dezember über dem südlichen. Die Wendekreise liegen deshalb bei 23,44° Breite. Nördlich des Polarkreises (66,56° = 90° − 23,44°) geht die Sonne an diesem Tag gar nicht unter.",

  // Zoom from the Earth in space (task 0031)
  skyAriaNow: "{sky} Gezeigt: Breite φ = {lat}, Deklination δ = {deg}°.",
  horizonAria:
    "Horizontblick: Zwei Sonnen beginnen im selben Moment unterzugehen. Zur Tagundnachtgleiche dauert der Untergang {eq} min, am gewählten Tag {sel} min.",
  horizonAriaNoSunset:
    "Horizontblick: Zur Tagundnachtgleiche dauert der Untergang {eq} min; am gewählten Tag gibt es keinen Sonnenuntergang.",
  skyAria:
    "Himmelskugel um dich als Beobachter mit den Tagesbahnen der Sonne. Ziehen oder die Pfeiltasten drehen die Ansicht; der Zoom-Regler darunter zoomt hinaus bis zur ganzen Erde im All.",
  zoomLabel: "Zoom",
  zoomEarth: "Erde im All",
  zoomSky: "Dein Himmel",
  earthAxis: "ERDACHSE",
  earthEquator: "ÄQUATOR",
  earthYou: "DU",
  earthNight: "NACHT",
  earthSunlight: "SONNENLICHT",
  earthSphereNote: "HIMMELSKUGEL SCHEMATISCH",
  zoomHeading: "Was zeigt „Erde im All“?",
  zoomText1:
    "Herausgezoomt sitzt die kleine Kugel dort auf der Erde, wo du stehst (Marke „DU“, auf der Breite φ). Die Himmelsachse ist parallel zur Erdachse, der Himmelsäquator parallel zur Ebene des Erdäquators. Deshalb steht die Himmelsachse bei dir genau um φ über dem Horizont.",
  zoomText2:
    "Licht und Schatten gehören zum gewählten Tag. Sobald dein Ort auf die Nachtseite kommt, geht für dich die Sonne unter.",
  // Look at the sunset point (task 0032)
  faceSet: "Blick zum Untergangspunkt",
  skyTangentPlane: "BERÜHREBENE",
  skyOnScreen: "AUF DEM BILD {angle}°",
  skyOnScreenTrue: "AUF DEM BILD {angle}° = γ",
  faceHeading: "Warum wirkt der Winkel verzerrt?",
  faceText1:
    "Der Schnittwinkel γ liegt in der Berührebene. Sie erscheint als helles Quadrat, wenn du die Kugel ziehst oder „Blick zum Untergangspunkt“ drückst. Schräg von der Seite gesehen wird das Quadrat zu einem schiefen Viereck, und jeder Winkel darin wirkt größer oder kleiner als γ (Anzeige „AUF DEM BILD“ neben dem Bogen).",
  faceText2:
    "Die Taste „Blick zum Untergangspunkt“ dreht die Ansicht, bis du von der Mitte der Kugel aus genau zum Untergangspunkt schaust – so wie du selbst der untergehenden Sonne nachsiehst. Dann ist das Quadrat wieder ein Quadrat, und der Winkel auf dem Bild ist genau γ.",
  faceText3:
    "Diesen Blick zeigt auch das Rennen unten; deshalb schneiden die Bahnen dort den Horizont im wahren Winkel γ. (Die rosa Sonne läuft dort zur Unterscheidung gespiegelt nach links.)",
  // Rotation and frame of reference (task 0033)
  spinPause: "Drehung anhalten",
  spinPlay: "Drehung fortsetzen",
  frameLabel: "Fest im Bild:",
  frameEarth: "Erde",
  frameSun: "Sonne",
  frameHeading: "Was steht still?",
  frameEarthItem:
    "<strong>Fest im Bild: Erde</strong> – die Erde bleibt stehen, und das Sonnenlicht wandert einmal am Tag um sie herum. So erleben wir es vom Boden aus.",
  frameSunItem:
    "<strong>Fest im Bild: Sonne</strong> – das Sonnenlicht fällt immer von links ein, und die Erde dreht sich einmal am Tag um ihre Achse, die sich je nach Jahreszeit zur Sonne hin oder von ihr weg neigt. Dein Standort fährt mit Horizont und kleiner Himmelskugel auf seinem Breitenkreis mit. Ziehen nach oben oder unten kippt das Bild um die Richtung der Sonnenstrahlen.",
  frameText:
    "Beides beschreibt dieselbe Bewegung, nur von einem anderen Standpunkt aus. Die Wahl gilt für die herausgezoomte Ansicht; „Dein Himmel“ zeigt immer den Blick von deinem Standort aus.",
  spinText:
    "„Drehung anhalten“ stoppt die Tagesdrehung in dieser Grafik; das Rennen unten hat seinen eigenen Knopf.",
};
