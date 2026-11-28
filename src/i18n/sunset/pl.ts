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
    "Ziemia obraca się przez cały rok tak samo szybko. Zmienia się kąt, pod jakim dzienna droga Słońca przecina horyzont. Przesuń Ziemię po orbicie poniżej i zobacz, jak zmienia się to przecięcie.",

  sphereHeading: "Sfera niebieska",
  sphereHint: "przeciągnij, aby obrócić · łuki w rzucie",
  skyAxis: "OŚ ŚWIATA",
  insetTitle: "LUPA KĄTA γ · PRAWDZIWY KSZTAŁT",

  controlsHeading: "Położenie na orbicie i miejsce",
  orbitAria: "Orbita Ziemi wokół Słońca — przeciągnij, aby zmienić porę roku",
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
  tiltText1:
    "Oś Ziemi jest nachylona o <strong>ε = 23,44°</strong> do płaszczyzny orbity – ε to nachylenie osi – i zachowuje swój kierunek w przestrzeni, gdy Ziemia krąży wokół Słońca. Dlatego punkt, nad którym Słońce stoi w południe w zenicie, wędruje w rytmie roku między zwrotnikami. Na niebie mierzy to <strong>deklinacja δ</strong> Słońca: jego kąt na północ (dodatni) lub na południe od równika niebieskiego, czyli równika Ziemi przeniesionego na niebo. Zachodzi <strong>sin δ = sin ε · sin λ</strong>, gdzie λ to długość na orbicie: kąt, o jaki Ziemia przesunęła się po orbicie od równonocy wiosennej (możesz ją przeciągać na rysunku orbity powyżej, gdzie jest podpisana jako λ).",
  tiltText2:
    "Na niebie δ przesuwa dzienną drogę równolegle na północ lub na południe. Droga pozostaje okręgiem wokół osi świata — ale przecina horyzont w innym miejscu, a więc pod innym kątem.",
  angleHeading: "Kąt przecięcia",
  angleText1:
    "<strong>Kąt przecięcia γ</strong> to kąt między dzienną drogą a horyzontem w punkcie zachodu; lupa na sferze niebieskiej pokazuje go w powiększeniu. W równonoc droga jest najbardziej stroma: dokładnie <strong>90° − φ</strong>, gdzie φ to szerokość geograficzna (suwak powyżej). Ku przesileniom punkt zachodu przesuwa się na północny zachód lub południowy zachód, a kąt robi się coraz bardziej płaski. Położenie punktu zachodu opisuje <strong>A</strong>: kąt mierzony wzdłuż horyzontu od kierunku północnego w stronę zachodnią aż do punktu zachodu Słońca – w równonoc dokładnie 90°. (Azymut zachodu powyżej liczony jest od północy przez wschód i wynosi 360° − A.) Zatem:",
  angleText2:
    "Pod horyzont sprowadza Słońce tylko pionowa składowa ruchu po drodze. Reszta przesuwa je bokiem wzdłuż horyzontu — czas mija, a wysokość nie maleje.",
  minutesHeading: "Od kąta do minut",
  minutesText1:
    "Tarcza Słońca ma średnicę około <strong>32′ = 0,533°</strong> (32 minuty kątowe). Zachód trwa tyle, ile Słońce potrzebuje, by stracić dokładnie tyle wysokości. Tu h to wysokość Słońca, czyli jego kąt nad horyzontem, a t to czas; dh/dt mówi, o ile stopni na godzinę maleje wysokość (wiersz „Tempo spadku wysokości dh/dt” powyżej). Ziemia obraca się o 15° na godzinę, co zapisujemy 15°/h:",
  minutesText2:
    "Na równiku (φ = 0) cos φ = 1 znika z równania — droga stoi tam zawsze prawie pionowo, a zachód jest krótki przez cały rok. Za kołem podbiegunowym sin γ dąży do zera: Słońce sunie wzdłuż horyzontu, zamiast go przeciąć.",
  footer:
    "Wszystkie wartości są obliczone czysto geometrycznie, dla środka tarczy Słońca, na kulistej Ziemi bez atmosfery. W praktyce zachód trwa nieco dłużej: refrakcja przy horyzoncie unosi obraz Słońca o dobre pół stopnia i rozciąga tarczę w pionie. Swój udział mają też mimośród orbity i wysokość obserwatora — nie zmieniają one jednak rzędu wielkości.",
} satisfies SunsetCatalog;
