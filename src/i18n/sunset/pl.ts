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

  sphereHeading: "Jedno nachylenie, dwie drogi",
  sphereNotesHeading: "Co pokazuje rysunek",
  sphereHint: "suwak lub przeciągnij w bok",
  skyAxis: "OŚ ŚWIATA",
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

  skyEquator: "RÓWNIK NIEBIESKI",
  skySelectedDay: "WYBRANY DZIEŃ",
  skyHorizon: "HORYZONT",
  skyAriaNow: "{sky} Widok: {stage}. Szerokość φ = {lat}, deklinacja δ = {deg}°.",
  horizonAria:
    "Widok horyzontu: dwa słońca zaczynają zachodzić w tej samej chwili. W równonoc zachód trwa {eq} min, w wybranym dniu {sel} min.",
  horizonAriaNoSunset:
    "Widok horyzontu: w równonoc zachód trwa {eq} min; w wybranym dniu nie ma zachodu Słońca.",
  skyAria:
    "Sfera niebieska wokół ciebie z dzienną drogą Słońca w czasie równonocy i w wybranym dniu oraz ze strzałkami w punkcie zachodu. Suwak „Kamera” poniżej prowadzi od widoku z boku do twojego własnego spojrzenia.",
  // Structured explanations (task 0035)
  termTilt: "Nachylenie osi ε",
  defTilt:
    "Kąt, o jaki oś Ziemi jest odchylona od prostej prostopadłej do płaszczyzny orbity: 23,44°.",
  termDeclination: "Deklinacja δ",
  defDeclination:
    "Kąt Słońca na północ (dodatni) lub na południe (ujemny) od równika niebieskiego.",
  termOrbitLon: "Długość na orbicie λ",
  defOrbitLon:
    "Kąt, o jaki Ziemia przesunęła się po orbicie od równonocy wiosennej (możesz ją przeciągać na rysunku orbity powyżej).",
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
  // One slope, two paths (task 0049)
  skySlope: "NACHYLENIE 90° − φ = {deg}°",
  skyGamma: "γ = {deg}°",
  skyMidnightSun: "DZIEŃ POLARNY: W WYBRANYM DNIU SŁOŃCE NIE ZACHODZI",
  skyPolarNight: "NOC POLARNA: W WYBRANYM DNIU SŁOŃCE NIE WSCHODZI",
  viewLabel: "Kamera",
  viewFrom: "Z boku",
  viewTo: "Twój widok",
  viewSide: "Widok z boku wzdłuż linii wschód–zachód",
  viewFly: "Przelot do ciebie, do środka",
  viewObserver: "Twój widok na zachód Słońca, z oknami",
  skyCaption:
    "Widziane z boku obie dzienne drogi mają to samo nachylenie: 90° − φ, gdzie φ to twoja szerokość geograficzna. W czasie równonocy Słońce przy horyzoncie schodzi prosto wzdłuż linii największego spadku. W inne dni przecina horyzont dalej na północ lub na południe, ukośnie do tej linii – jak droga biegnąca w poprzek zbocza – a więc pod mniejszym kątem.",
  legendDown: "Strzałka w dół zbocza: traci wysokość",
  legendSide: "Strzałka w bok: zostaje na tej samej wysokości",
  legendWindow: "Okno z linią wzroku i śladem Słońca",
  curiousHeading: "Dla dociekliwych: wzory",
  curiousIntro: "Liczby w odczycie wynikają z trzech wzorów. Ich symbole oznaczają:",
  curiousDecl: "Deklinacja Słońca w wybranym dniu:",
  curiousGamma: "Kąt przecięcia w punkcie zachodu:",
  curiousRate: "Jak szybko spada tam wysokość Słońca:",
  termFallLine: "Linia największego spadku",
  defFallLine:
    "Najbardziej stroma droga w dół po pochyłej powierzchni – tędy spływałaby woda. Wszystkie dzienne drogi leżą w płaszczyznach o tym samym nachyleniu i mają wspólną linię największego spadku.",
  termWindow: "Okno",
  defWindow:
    "Wyobrażona szyba między tobą a punktem zachodu. Linia wzroku od twojego oka do Słońca rysuje na niej drogę Słońca tak, jak ją widzisz – z prawdziwym kątem γ.",
  stagesHeading: "Trzy widoki",
  stageSideItem:
    "<strong>Z boku</strong> patrzysz wzdłuż linii wschód–zachód. Każda dzienna droga to okrąg wokół osi świata; stąd oba okręgi wyglądają jak kreski o tym samym nachyleniu.",
  stageFlyItem:
    "<strong>Przelot:</strong> kamera przesuwa się do ciebie, do środka. Płaszczyzny dziennych dróg widać jako blade tarcze, a ich linię największego spadku jako linię przerywaną.",
  stageObserverItem:
    "<strong>Twój widok:</strong> stojąc tuż za sobą, patrzysz przez okno w stronę każdego punktu zachodu. Gdy Słońce schodzi, linia wzroku rysuje jego drogę na szybie, a przy horyzoncie pokazuje kąt γ.",
  whyHeading: "Dlaczego więc zachód trwa dłużej?",
  whyText:
    "Ziemia obraca się zawsze tak samo szybko, więc Słońce równo przesuwa się po swoim okręgu. W czasie równonocy cały ten ruch przy horyzoncie idzie w dół zbocza. W inne dni część ruchu idzie w bok: to zabiera czas, a Słońce nie traci wysokości. Dlatego jego tarcza potrzebuje więcej czasu, by całkiem zniknąć za horyzontem.",
  seasonText: "Dlaczego dzienna droga w ciągu roku przesuwa się na północ i na południe, pokazuje",
  seasonLink: "model 3D Słońca, Ziemi i Księżyca.",
} satisfies SunsetCatalog;
