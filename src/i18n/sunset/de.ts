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
  sphereHint: "ziehen zum Drehen · Bögen projiziert",
  /** Canvas labels (drawn in capitals in a small monospace font). */
  skyAxis: "HIMMELSACHSE",
  insetTitle: "WINKELLUPE γ · WAHRE GESTALT",

  // Orbit and location
  controlsHeading: "Bahnposition & Standort",
  orbitAria: "Erdbahn um die Sonne — ziehen ändert die Jahreszeit",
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
  tiltHeading: "Woher die Neigung kommt",
  tiltText1:
    "Die Erdachse steht um <strong>ε = 23,44°</strong> schief zur Bahnebene – ε heißt Achsneigung – und behält ihre Richtung im Raum bei, während die Erde umläuft. Dadurch wandert der Punkt, über dem die Sonne mittags senkrecht steht, im Jahresrhythmus zwischen den Wendekreisen. Am Himmel misst das die <strong>Deklination δ</strong> der Sonne: ihr Winkel nördlich (positiv) oder südlich des Himmelsäquators, also des an den Himmel verlängerten Erdäquators. Es gilt <strong>sin δ = sin ε · sin λ</strong>. Dabei ist λ die Bahnlänge: der Winkel, um den die Erde seit dem Frühlingspunkt auf ihrer Bahn weitergelaufen ist (in der Erdbahn-Grafik oben ziehbar und als λ angezeigt).",
  tiltText2:
    "Am Himmel verschiebt δ die Tagesbahn parallel nach Norden oder Süden. Zur Tagundnachtgleiche (um den 20. März und 23. September; die zugehörigen Stellen der Erdbahn heißen Frühlings- und Herbstpunkt) ist δ = 0, und Tag und Nacht sind überall gleich lang. Zu den Sonnenwenden (um den 21. Juni und 21. Dezember) erreicht δ ±23,44° – längster und kürzester Tag. Die Bahn bleibt ein Kreis um die Himmelsachse – aber sie trifft den Horizont an einer anderen Stelle und damit in einem anderen Winkel.",
  angleHeading: "Der Schnittwinkel",
  angleText1:
    "Der <strong>Schnittwinkel γ</strong> ist der Winkel zwischen der Tagesbahn und dem Horizont im Untergangspunkt; die Winkellupe in der Himmelskugel zeigt ihn vergrößert. Zur Tagundnachtgleiche steht die Bahn am steilsten: genau <strong>90° − φ</strong>, wobei φ die geografische Breite ist (Regler oben). Zu den Sonnenwenden rutscht der Untergangspunkt nach Nordwest bzw. Südwest, und der Winkel wird flacher. Wo der Untergangspunkt liegt, beschreibt <strong>A</strong>: der Winkel entlang des Horizonts vom Nordpunkt über Westen bis zum Untergangspunkt, zur Tagundnachtgleiche genau 90°. (Der Untergangsazimut oben wird von Norden über Osten gezählt und ist 360° − A.) Damit gilt:",
  angleText2:
    "Nur der senkrechte Anteil der Bahnbewegung bringt die Sonne unter den Horizont. Der Rest schiebt sie seitlich am Horizont entlang — verbrauchte Zeit ohne Höhenverlust.",
  minutesHeading: "Von Winkel zu Minuten",
  minutesText1:
    "Die Sonnenscheibe misst rund <strong>32′ = 0,533°</strong> (32 Bogenminuten). Ein Untergang dauert so lange, wie die Sonne braucht, um genau diesen Betrag an Höhe zu verlieren. Dabei ist h die Höhe der Sonne, also ihr Winkel über dem Horizont, und t die Zeit; dh/dt sagt, um wie viel Grad pro Stunde die Höhe sinkt (Zeile „Höhenrate dh/dt“ oben). Die Erde dreht sich um 15° pro Stunde, geschrieben 15°/h:",
  minutesText2:
    "Am Äquator (φ = 0) ist cos φ = 1 – die Bahn steht dort immer fast senkrecht, und der Untergang ist ganzjährig kurz. In der Nähe der Polarkreise (im Erdbild oben) geht sin γ gegen null: Die Sonne schleift am Horizont entlang, statt ihn zu durchstoßen.",
  footer:
    "Alle Werte sind rein geometrisch gerechnet, für den Mittelpunkt der Sonnenscheibe auf einer Kugelerde ohne Atmosphäre. In der Praxis dauert der Untergang etwas länger: Die Refraktion, also die Brechung des Lichts in der Luft, hebt das Sonnenbild nahe dem Horizont um gut 0,5° an und streckt die Scheibe vertikal. Auch die Bahnexzentrizität (die Erdbahn ist kein genauer Kreis, sondern leicht elliptisch) und die Höhe des Beobachters spielen mit hinein – sie ändern die Größenordnung aber nicht.",

  // Explanations (task 0023)
  skyEquator: "HIMMELSÄQUATOR",
  skySelectedDay: "GEWÄHLTER TAG",
  skyHorizon: "HORIZONT",
  sphereCaption:
    "Die Himmelskugel ist die gedachte Kugel um dich herum, auf der wir Sonne und Sterne sehen; die flache Scheibe in der Mitte ist dein Horizont. Die Himmelsachse ist die verlängerte Erdachse – um sie scheint sich der ganze Himmel einmal am Tag zu drehen. Türkis: die Tagesbahn der Sonne zur Tagundnachtgleiche. Sie liegt genau auf dem Himmelsäquator, dem an den Himmel verlängerten Erdäquator. Rosa: die Tagesbahn am gewählten Tag. Der Kasten unten rechts zeigt den Winkel γ, unter dem die Bahn den Horizont schneidet, unverzerrt.",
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
  skyAria:
    "Himmelskugel um dich als Beobachter mit den Tagesbahnen der Sonne. Ziehen dreht die Ansicht; der Zoom-Regler darunter zoomt hinaus bis zur ganzen Erde im All.",
  zoomLabel: "Zoom",
  zoomEarth: "Erde im All",
  zoomSky: "Dein Himmel",
  earthAxis: "ERDACHSE",
  earthEquator: "ÄQUATOR",
  earthYou: "DU",
  earthNight: "NACHT",
  earthSunlight: "SONNENLICHT",
  earthSphereNote: "HIMMELSKUGEL SCHEMATISCH",
  zoomCaption:
    "Herausgezoomt („Erde im All“): Die kleine Kugel sitzt dort auf der Erde, wo du stehst (Marke „DU“, auf der Breite φ). Dein Horizont ist die Ebene, die die Erde an diesem Punkt berührt. Die Himmelsachse ist parallel zur Erdachse, der Himmelsäquator parallel zur Ebene des Erdäquators – deshalb steht die Himmelsachse bei dir genau um φ über dem Horizont. Licht und Schatten gehören zum gewählten Tag. Das Bild dreht sich mit der Erde mit, darum wandert hier das Sonnenlicht um die Erde: Sobald dein Ort auf die Nachtseite kommt, geht für dich die Sonne unter. Die Himmelskugel ist viel zu klein gezeichnet – in Wirklichkeit ist sie unendlich weit weg und für alle Orte der Erde dieselbe.",
  // Look at the sunset point (task 0032)
  faceSet: "Blick zum Untergangspunkt",
  skyTangentPlane: "BERÜHREBENE",
  skyOnScreen: "AUF DEM BILD {angle}°",
  skyOnScreenTrue: "AUF DEM BILD {angle}° = γ",
  faceCaption:
    "Warum sieht der Winkel am Untergangspunkt in der Kugel anders aus als in der Winkellupe? Der Schnittwinkel γ liegt in der <strong>Berührebene</strong>: der Ebene, die die Himmelskugel im Untergangspunkt berührt. Wenn du die Kugel ziehst oder die Taste „Blick zum Untergangspunkt“ drückst, erscheint sie als helles Quadrat. Schräg von der Seite gesehen wird das Quadrat zu einem schiefen Viereck, und jeder Winkel darin wirkt verzerrt – größer oder kleiner als γ (Anzeige „AUF DEM BILD“ neben dem Bogen). Die Taste dreht die Ansicht, bis du von der Mitte der Kugel aus genau zum Untergangspunkt schaust, so wie du selbst dastehst und der untergehenden Sonne nachsiehst. Dann ist das Quadrat wieder ein Quadrat, und der Winkel auf dem Bild ist genau γ. Diesen Blick zeigt auch das Rennen unten: Deshalb schneiden die Bahnen dort den Horizont im wahren Winkel γ. (Die rosa Sonne läuft dort zur Unterscheidung gespiegelt nach links.)",
  // Rotation and frame of reference (task 0033)
  spinPause: "Drehung anhalten",
  spinPlay: "Drehung fortsetzen",
  frameLabel: "Fest im Bild:",
  frameEarth: "Erde",
  frameSun: "Sonne",
  frameCaption:
    "Was steht still? Ein <strong>Bezugssystem</strong> legt fest, von wo aus man eine Bewegung beschreibt. Mit „Fest im Bild: Erde“ (wie oben beschrieben) bleibt die Erde stehen, und das Sonnenlicht wandert einmal am Tag um sie herum – so erleben wir es vom Boden aus. Mit „Sonne“ bleibt das Sonnenlicht stehen, und die Erde dreht sich einmal am Tag um ihre Achse; dein Standort mit deinem Horizont und deiner kleinen Himmelskugel fährt dabei auf seinem Breitenkreis mit. Dabei fällt das Sonnenlicht immer von links ein, und die Erdachse neigt sich je nach Jahreszeit zur Sonne hin oder von ihr weg; Ziehen nach oben oder unten kippt das Bild um die Richtung der Sonnenstrahlen. Beides beschreibt dieselbe Bewegung, nur von einem anderen Standpunkt aus. Die Wahl gilt für die herausgezoomte Ansicht; „Dein Himmel“ zeigt immer den Blick von deinem Standort aus. „Drehung anhalten“ stoppt die Tagesdrehung in dieser Grafik; das Rennen unten hat seinen eigenen Knopf.",
};
