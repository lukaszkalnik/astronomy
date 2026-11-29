import type { SunsetCatalog } from "./index.ts";

/** Sunset page – Polish. */
export default {
  title: "Nachylenie dziennej drogi Słońca — dlaczego zachody słońca trwają różnie długo",
  ogTitle: "Dlaczego niektóre zachody słońca trwają dłużej niż inne?",
  description:
    "Dlaczego Słońce zachodzi szybciej lub wolniej w zależności od pory roku i szerokości geograficznej – wyjaśnione interaktywnie na orbicie Ziemi, sferze niebieskiej i widoku horyzontu.",

  eyebrow: "Mechanika orbitalna · Droga dzienna · Przecięcie z horyzontem",
  heading: "To nie Słońce zwalnia — <em>to jego droga się spłaszcza</em>",
  standfirst:
    "Ziemia obraca się przez cały rok tak samo szybko. Zmienia się kąt, pod jakim dzienna droga Słońca – łuk, który zakreśla ono na niebie w ciągu dnia – przecina horyzont. Przesuń Ziemię po orbicie poniżej i zobacz, jak zmienia się to przecięcie.",

  sphereHeading: "Sfera niebieska",
  sphereNotesHeading: "Sfera niebieska – objaśnienia",
  sphereHint: "przeciągnij lub użyj strzałek, aby obrócić · łuki w rzucie",
  skyAxis: "OŚ ŚWIATA",
  insetTitle: "LUPA KĄTA γ · PRAWDZIWY KSZTAŁT",

  controlsHeading: "Położenie na orbicie i miejsce",
  orbitAria: "Orbita Ziemi wokół Słońca — przeciągnij lub użyj strzałek, aby zmienić porę roku",
  orbitValue: "{date}, długość na orbicie λ = {lam}°, deklinacja δ = {deg}°",
  orbitDeclination: "Deklinacja δ = {deg}°",
  marchEquinox: "Równonoc wiosenna",
  juneSolstice: "Przesilenie letnie",
  septemberEquinox: "Równonoc jesienna",
  decemberSolstice: "Przesilenie zimowe",
  latLabel: "Szerokość geograficzna φ",
  latValue: "{lat}° N",
  placeEquator: "Równik",
  placeNewYork: "Nowy Jork",
  placeCologne: "Kolonia",
  placeStockholm: "Sztokholm",
  placeTromso: "Tromsø",

  readoutHeading: "Zachód na horyzoncie",
  rowEquinox: "Równonoc · δ = 0°",
  rowSelected: "wybrane",
  rowGamma: "Nachylenie drogi γ (wybrane)",
  rowRate: "Tempo spadku wysokości dh/dt",
  rowAzimuth: "Azymut zachodu",
  unitMinutes: "min",
  unitDegPerHour: "°/h",
  unitAzimuth: "° (od Pn)",
  minutes: "{value} min",
  factorLonger: "dłużej niż w równonoc",
  factorSame: "tak samo — droga jest tu najbardziej stroma",
  factorNone: "brak zachodu w tym układzie",
  warnMidnightSun:
    "Dzień polarny: na tej szerokości i przy tej deklinacji Słońce pozostaje nad horyzontem — nie ma zachodu.",
  warnPolarNight:
    "Noc polarna: na tej szerokości i przy tej deklinacji Słońce nie wznosi się ponad horyzont.",

  raceHeading: "Widok horyzontu — wyścig dwóch słońc",
  horizonScale: "Szerokość obrazu ≈ {fov}° na horyzoncie · tarcza Słońca {disc}°",
  legendEquinoxPath: "Droga w równonoc",
  legendSelectedPath: "Wybrana droga",
  legendStart: "Oba słońca startują w chwili, gdy ich górna krawędź dotyka horyzontu.",
  pause: "Pauza",
  play: "Odtwórz",
  again: "Od nowa",

  tiltHeading: "Skąd bierze się nachylenie",
  angleHeading: "Kąt przecięcia",
  angleText2:
    "Pod horyzont sprowadza Słońce tylko pionowa składowa ruchu po drodze. Reszta przesuwa je bokiem wzdłuż horyzontu — czas mija, a wysokość nie maleje.",
  minutesHeading: "Od kąta do minut",
  minutesText2:
    "Na równiku (φ = 0) cos φ = 1 – droga stoi tam zawsze prawie pionowo, a zachód jest krótki przez cały rok. W pobliżu kół podbiegunowych (zobacz rysunek Ziemi powyżej) sin γ dąży do zera: Słońce sunie wzdłuż horyzontu, zamiast go przeciąć.",
  skyEquator: "RÓWNIK NIEBIESKI",
  skySelectedDay: "WYBRANY DZIEŃ",
  skyHorizon: "HORYZONT",
  earthFigAria:
    "Ziemia w przesilenie czerwcowe, widziana z boku: oś jest nachylona o ε = 23,44° ku Słońcu, a światło pada pionowo na zwrotnik Raka.",
  earthFigSunlight: "Światło Słońca",
  earthFigAxis: "Oś Ziemi",
  earthFigPolarCircle: "koło podbiegunowe 66,56° N",
  earthFigTropicNorth: "zwrotnik Raka 23,44° N",
  earthFigEquator: "równik 0°",
  earthFigTropicSouth: "zwrotnik Koziorożca 23,44° S",
  earthFigPolarCircleSouth: "koło podbiegunowe 66,56° S",
  earthFigCaption:
    "Ziemia około 21 czerwca, widziana z boku; prawa połowa jest w nocy. Ponieważ oś jest nachylona o ε, Słońce stoi w południe dokładnie nad zwrotnikiem Raka, a około 21 grudnia nad zwrotnikiem Koziorożca. Dlatego zwrotniki leżą na 23,44° szerokości. Na północ od koła podbiegunowego (66,56° = 90° − 23,44°) Słońce tego dnia w ogóle nie zachodzi.",

  // Zoom from the Earth in space (task 0031)
  skyAriaNow: "{sky} Pokazano: szerokość φ = {lat}, deklinacja δ = {deg}°.",
  horizonAria:
    "Widok horyzontu: dwa słońca zaczynają zachodzić w tej samej chwili. W równonoc zachód trwa {eq} min, w wybranym dniu {sel} min.",
  horizonAriaNoSunset:
    "Widok horyzontu: w równonoc zachód trwa {eq} min; w wybranym dniu nie ma zachodu Słońca.",
  skyAria:
    "Sfera niebieska wokół ciebie, obserwatora, z dziennymi drogami Słońca. Przeciągnij lub użyj strzałek, aby obrócić widok; suwak powiększenia poniżej oddala obraz aż do całej Ziemi w kosmosie.",
  zoomLabel: "Powiększenie",
  zoomEarth: "Ziemia w kosmosie",
  zoomSky: "Twoje niebo",
  earthAxis: "OŚ ZIEMI",
  earthEquator: "RÓWNIK",
  earthYou: "TY",
  earthNight: "NOC",
  earthSunlight: "ŚWIATŁO SŁOŃCA",
  earthSphereNote: "SFERA NIEBIESKA POGLĄDOWO",
  // Look at the sunset point (task 0032)
  faceSet: "Patrz na punkt zachodu",
  skyTangentPlane: "PŁASZCZYZNA STYCZNA",
  skyOnScreen: "NA EKRANIE {angle}°",
  skyOnScreenTrue: "NA EKRANIE {angle}° = γ",
  // Rotation and frame of reference (task 0033)
  spinPause: "Zatrzymaj obrót",
  spinPlay: "Wznów obrót",
  frameLabel: "Nieruchome na obrazie:",
  frameEarth: "Ziemia",
  frameSun: "Słońce",
  // Structured explanations (task 0035)
  proseHeading: "Jak to policzyć",
  tiltText1:
    "Oś Ziemi jest nachylona do płaszczyzny orbity i zachowuje swój kierunek w przestrzeni, gdy Ziemia krąży wokół Słońca. Dlatego punkt, nad którym Słońce stoi w południe w zenicie, wędruje w rytmie roku tam i z powrotem między zwrotnikami.",
  termTilt: "Nachylenie osi ε",
  defTilt:
    "Kąt, o jaki oś Ziemi jest odchylona od prostej prostopadłej do płaszczyzny orbity: 23,44°.",
  termDeclination: "Deklinacja δ",
  defDeclination:
    "Kąt Słońca na północ (dodatni) lub na południe (ujemny) od równika niebieskiego.",
  termOrbitLon: "Długość na orbicie λ",
  defOrbitLon:
    "Kąt, o jaki Ziemia przesunęła się po orbicie od równonocy wiosennej (możesz ją przeciągać na rysunku orbity powyżej).",
  formulaIntro: "Zatem:",
  tiltText2: "Na niebie δ przesuwa dzienną drogę równolegle na północ lub na południe:",
  tiltEquinoxItem:
    "<strong>Równonoc</strong> (około 20 marca i 23 września): δ = 0, dzień i noc trwają wszędzie tyle samo. Odpowiadające im punkty orbity to punkt równonocy wiosennej i jesiennej.",
  tiltSolsticeItem:
    "<strong>Przesilenia</strong> (około 21 czerwca i 21 grudnia): δ = ±23,44°, najdłuższy i najkrótszy dzień.",
  tiltText3:
    "Droga pozostaje okręgiem wokół osi świata – ale przecina horyzont w innym miejscu, a więc pod innym kątem.",
  angleText1:
    "<strong>Kąt przecięcia γ</strong> to kąt między dzienną drogą a horyzontem w punkcie zachodu; lupa na sferze niebieskiej pokazuje go w powiększeniu. W równonoc droga jest najbardziej stroma, dokładnie 90° − φ. Ku przesileniom punkt zachodu przesuwa się na północny zachód lub południowy zachód, a kąt robi się coraz bardziej płaski.",
  termLatitude: "Szerokość geograficzna φ",
  defLatitude: "Jak daleko na północ od równika stoisz (suwak powyżej).",
  termSetAngle: "Kąt A",
  defSetAngle:
    "Położenie punktu zachodu, mierzone wzdłuż horyzontu od kierunku północnego w stronę zachodnią – w równonoc dokładnie 90°. Azymut zachodu powyżej liczony jest natomiast od północy przez wschód i wynosi 360° − A.",
  minutesText1:
    "Tarcza Słońca ma średnicę około <strong>32′ = 0,533°</strong> (32 minuty kątowe). Zachód trwa tyle, ile Słońce potrzebuje, by stracić dokładnie tyle wysokości.",
  termHeight: "Wysokość h",
  defHeight: "Kąt Słońca nad horyzontem; t to czas.",
  termRate: "Tempo spadku wysokości dh/dt",
  defRate:
    "O ile stopni na godzinę maleje wysokość (wiersz „Tempo spadku wysokości dh/dt” powyżej).",
  termTurn: "15°/h",
  defTurn: "Tak szybko obraca się Ziemia: 15° na godzinę.",
  accuracyHeading: "Jak dokładne są te wartości?",
  accuracyText:
    "Wszystkie wartości są czysto geometryczne: dla środka tarczy Słońca, na kulistej Ziemi bez atmosfery. W praktyce zachód trwa nieco dłużej. Wpływają na to:",
  accuracyRefraction:
    "<strong>Refrakcja</strong>, czyli załamanie światła w powietrzu: podnosi obraz Słońca przy horyzoncie o dobre 0,5° i rozciąga tarczę w pionie.",
  accuracyEccentricity:
    "<strong>Mimośród orbity</strong>: orbita Ziemi nie jest dokładnym okręgiem, lecz lekką elipsą.",
  accuracyObserver: "<strong>Wysokość obserwatora</strong> nad ziemią lub nad morzem.",
  accuracyTail: "Nie zmieniają one jednak rzędu wielkości.",
  sphereLegendEquinox: "Dzienna droga w równonoc, na równiku niebieskim",
  sphereLegendSelected: "Dzienna droga w wybranym dniu",
  sphereLegendInset: "Ramka w prawym dolnym rogu: kąt γ bez zniekształceń",
  termsHeading: "Pojęcia na rysunku",
  termSphere: "Sfera niebieska",
  defSphere:
    "Wyobrażona kula wokół ciebie, na której widzimy Słońce i gwiazdy. Jest nieskończenie daleko i taka sama dla każdego miejsca na Ziemi – na rysunku jest o wiele za mała.",
  termHorizon: "Horyzont",
  defHorizon: "Płaska tarcza pośrodku: płaszczyzna, która dotyka Ziemi tam, gdzie stoisz.",
  termAxis: "Oś świata",
  defAxis:
    "Przedłużenie osi Ziemi na niebo. Wokół niej całe niebo pozornie obraca się raz na dobę.",
  termCelestialEquator: "Równik niebieski",
  defCelestialEquator: "Równik Ziemi przeniesiony na niebo.",
  termDailyPath: "Dzienna droga",
  defDailyPath:
    "Okrąg, który Słońce zatacza w ciągu doby wokół osi świata. Tam, gdzie przecina horyzont, Słońce zachodzi.",
  termGamma: "Kąt przecięcia γ",
  defGamma: "Kąt, pod którym dzienna droga przecina horyzont w punkcie zachodu.",
  termTangentPlane: "Płaszczyzna styczna",
  defTangentPlane:
    "Płaszczyzna, która dotyka sfery niebieskiej w punkcie zachodu; na rysunku jasny kwadrat. Leży w niej kąt γ.",
  termFrame: "Układ odniesienia",
  defFrame: "Mówi, z jakiego miejsca opisujemy ruch – czyli co na obrazie stoi w miejscu.",
  zoomHeading: "Co pokazuje „Ziemia w kosmosie”?",
  zoomText1:
    "Po oddaleniu mała kula leży na Ziemi tam, gdzie stoisz (znacznik „TY”, na szerokości φ). Oś świata jest równoległa do osi Ziemi, a równik niebieski – do płaszczyzny równika Ziemi. Dlatego oś świata wznosi się nad twoim horyzontem dokładnie o φ.",
  zoomText2:
    "Światło i cień odpowiadają wybranemu dniowi. Gdy tylko twoje miejsce znajdzie się po stronie nocnej, Słońce u ciebie zachodzi.",
  faceHeading: "Dlaczego kąt wygląda na zniekształcony?",
  faceText1:
    "Kąt przecięcia γ leży w płaszczyźnie stycznej. Widać ją jako jasny kwadrat, gdy przeciągasz sferę albo naciskasz „Patrz na punkt zachodu”. Oglądany z ukosa kwadrat zmienia się w przekrzywiony czworokąt, a każdy kąt w nim wygląda na większy lub mniejszy niż γ (wartość „NA EKRANIE” obok łuku).",
  faceText2:
    "Przycisk „Patrz na punkt zachodu” obraca widok, aż ze środka sfery patrzysz prosto na punkt zachodu – tak jak wtedy, gdy stoisz i odprowadzasz wzrokiem zachodzące Słońce. Wtedy kwadrat znów jest kwadratem, a kąt na ekranie wynosi dokładnie γ.",
  faceText3:
    "Ten sam widok pokazuje wyścig poniżej – dlatego drogi przecinają tam horyzont pod prawdziwym kątem γ. (Różowe słońce biegnie tam w lustrzanym odbiciu w lewo, żeby oba łatwo odróżnić.)",
  frameHeading: "Co stoi w miejscu?",
  frameEarthItem:
    "<strong>Nieruchome na obrazie: Ziemia</strong> – Ziemia stoi w miejscu, a światło słoneczne okrąża ją raz na dobę. Tak przeżywamy to na powierzchni Ziemi.",
  frameSunItem:
    "<strong>Nieruchome na obrazie: Słońce</strong> – światło pada zawsze z lewej strony, a Ziemia obraca się raz na dobę wokół własnej osi, która zależnie od pory roku pochyla się ku Słońcu albo od niego. Twoje miejsce razem z horyzontem i małą sferą niebieską przesuwa się po swoim równoleżniku. Przeciąganie w górę lub w dół przechyla obraz wokół kierunku promieni słonecznych.",
  frameText:
    "Oba opisy przedstawiają ten sam ruch, tylko z innego punktu widzenia. Wybór dotyczy widoku z oddali; „Twoje niebo” zawsze pokazuje widok z miejsca, w którym stoisz.",
  spinText:
    "„Zatrzymaj obrót” zatrzymuje dobowy obrót na tej grafice; wyścig poniżej ma własny przycisk.",
} satisfies SunsetCatalog;
