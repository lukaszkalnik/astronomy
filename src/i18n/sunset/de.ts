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
  sphereHeading: "Eine Neigung, zwei Wege",
  sphereNotesHeading: "Was das Bild zeigt",
  sphereHint: "Regler oder seitlich ziehen",
  /** Canvas labels (drawn in capitals in a small monospace font). */
  skyAxis: "HIMMELSACHSE",
  skySlope: "NEIGUNG 90° − φ = {deg}°",
  skyGamma: "γ = {deg}°",
  skyMidnightSun: "MITTERNACHTSSONNE: AM GEWÄHLTEN TAG KEIN UNTERGANG",
  skyPolarNight: "POLARNACHT: AM GEWÄHLTEN TAG KEIN AUFGANG",
  // Camera control of the slope figure (task 0049)
  viewLabel: "Kamera",
  viewFrom: "Seite",
  viewTo: "Dein Blick",
  viewSide: "Seitenansicht entlang der Ost-West-Linie",
  viewFly: "Flug zu dir in die Mitte",
  viewObserver: "Dein Blick zum Untergang, mit Fenstern",
  skyCaption:
    "Von der Seite gesehen sind beide Tagesbahnen gleich geneigt: um 90° − φ, wobei φ deine geografische Breite ist. Zur Tagundnachtgleiche läuft die Sonne am Horizont genau die Falllinie hinab. An anderen Tagen kreuzt sie ihn weiter nördlich oder südlich und schräg zur Falllinie – wie eine Straße quer am Hang – und damit flacher.",
  legendDown: "Pfeil bergab: verliert Höhe",
  legendSide: "Pfeil seitwärts: bleibt auf gleicher Höhe",
  legendWindow: "Fenster mit Sichtlinie und Spur der Sonne",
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

  // For the curious (formulas, task 0049)
  curiousHeading: "Für Neugierige: die Formeln",
  curiousIntro: "Die Zahlen in der Anzeige folgen aus drei Formeln. Die Zeichen darin bedeuten:",
  curiousDecl: "Die Deklination der Sonne am gewählten Tag:",
  curiousGamma: "Der Schnittwinkel am Untergangspunkt:",
  curiousRate: "Wie schnell die Höhe der Sonne dort sinkt:",
  termTilt: "Achsneigung ε",
  defTilt:
    "Der Winkel, um den die Erdachse gegen die Senkrechte auf der Bahnebene gekippt ist: 23,44°.",
  termDeclination: "Deklination δ",
  defDeclination:
    "Der Winkel der Sonne nördlich (positiv) oder südlich (negativ) des Himmelsäquators.",
  termOrbitLon: "Bahnlänge λ",
  defOrbitLon:
    "Der Winkel, um den die Erde seit dem Frühlingspunkt auf ihrer Bahn weitergelaufen ist (in der Erdbahn-Grafik oben ziehbar).",
  termLatitude: "Geografische Breite φ",
  defLatitude: "Wie weit nördlich des Äquators du stehst (Regler oben).",
  termSetAngle: "Winkel A",
  defSetAngle:
    "Wo der Untergangspunkt liegt: entlang des Horizonts vom Nordpunkt über Westen gezählt, zur Tagundnachtgleiche genau 90°. Der Untergangsazimut oben wird dagegen von Norden über Osten gezählt und ist 360° − A.",
  minutesText1:
    "Die Sonnenscheibe misst rund <strong>32′ = 0,533°</strong> (32 Bogenminuten). Ein Untergang dauert so lange, wie die Sonne braucht, um genau diesen Betrag an Höhe zu verlieren.",
  termHeight: "Höhe h",
  defHeight: "Der Winkel der Sonne über dem Horizont; t ist die Zeit.",
  termRate: "Höhenrate dh/dt",
  defRate: "Um wie viel Grad pro Stunde die Höhe sinkt (Zeile „Höhenrate dh/dt“ oben).",
  termTurn: "15°/h",
  defTurn: "So schnell dreht sich die Erde: 15° pro Stunde.",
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
  termFallLine: "Falllinie",
  defFallLine:
    "Der steilste Weg bergab auf einer schrägen Fläche – dort, wo Wasser hinunterrinnen würde. Alle Tagesbahnen liegen in gleich geneigten Ebenen und haben dieselbe Falllinie.",
  termWindow: "Fenster",
  defWindow:
    "Eine gedachte Glasscheibe zwischen dir und dem Untergangspunkt. Die Sichtlinie von deinem Auge zur Sonne zeichnet darauf die Bahn, so wie du sie siehst – mit dem wahren Winkel γ.",
  stagesHeading: "Die drei Ansichten",
  stageSideItem:
    "<strong>Von der Seite</strong> schaust du entlang der Ost-West-Linie. Jede Tagesbahn ist ein Kreis um die Himmelsachse; von hier sind beide Kreise Striche mit derselben Neigung.",
  stageFlyItem:
    "<strong>Hineinfliegen:</strong> Die Kamera fliegt zu dir in die Mitte. Die Ebenen der Tagesbahnen erscheinen als blasse Scheiben, ihre Falllinie gestrichelt.",
  stageObserverItem:
    "<strong>Dein Blick:</strong> Hinter dir stehend schaust du durch ein Fenster zu jedem Untergangspunkt. Läuft die Sonne hinab, zeichnet die Sichtlinie ihre Bahn auf das Glas, am Horizont mit dem Winkel γ.",
  whyHeading: "Warum dauert der Untergang dann länger?",
  whyText:
    "Die Erde dreht sich immer gleich schnell, also wandert die Sonne gleichmäßig ihren Kreis entlang. Zur Tagundnachtgleiche geht diese Bewegung am Horizont ganz bergab. An anderen Tagen geht ein Teil seitwärts: Das kostet Zeit, ohne dass die Sonne Höhe verliert. Deshalb braucht ihre Scheibe länger, bis sie ganz hinter dem Horizont verschwunden ist.",
  seasonText: "Warum die Tagesbahn im Lauf des Jahres nach Norden und Süden wandert, zeigt das",
  seasonLink: "3D-Modell von Sonne, Erde und Mond.",
  skyAriaNow: "{sky} Ansicht: {stage}. Breite φ = {lat}, Deklination δ = {deg}°.",
  horizonAria:
    "Horizontblick: Zwei Sonnen beginnen im selben Moment unterzugehen. Zur Tagundnachtgleiche dauert der Untergang {eq} min, am gewählten Tag {sel} min.",
  horizonAriaNoSunset:
    "Horizontblick: Zur Tagundnachtgleiche dauert der Untergang {eq} min; am gewählten Tag gibt es keinen Sonnenuntergang.",
  skyAria:
    "Himmelskugel um dich mit der Tagesbahn der Sonne zur Tagundnachtgleiche und am gewählten Tag, mit Pfeilen am Untergangspunkt. Der Kamera-Regler darunter führt von der Seitenansicht bis zu deinem eigenen Blick.",
};
