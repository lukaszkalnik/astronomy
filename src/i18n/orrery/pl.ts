import type { OrreryCatalog } from "./index.ts";

/** 3D model of Sun, Earth and Moon (orrery) – Polish. */
export default {
  title: "Słońce, Ziemia i Księżyc w 3D",
  ogTitle: "Słońce, Ziemia i Księżyc jako model 3D",
  description:
    "Model 3D Słońca, Ziemi i Księżyca w ich prawdziwych położeniach: puść czas i zobacz, jak mijają dni, miesiące i rok.",

  eyebrow: "Model 3D · w budowie",
  heading: "Słońce, Ziemia i Księżyc w 3D",
  standfirst:
    "Słońce, Ziemia i Księżyc stoją tu tam, gdzie naprawdę są w wybranej chwili. Puść czas: Ziemia się obraca, Księżyc krąży wokół Ziemi, a oba ciała wędrują wokół Słońca. Przybliż aż do powierzchni Ziemi, a zobaczysz, jak Słońce i Księżyc wędrują po niebie nad twoim miejscem.",

  figureHeading: "Słońce, Ziemia i Księżyc w przestrzeni",
  sceneAria: "Model 3D w chwili: {when}, {view} Faza Księżyca: {phase}. {scale} {motion}",
  sceneAriaPlaying: "Czas płynie.",
  sceneAriaPaused: "Czas jest zatrzymany.",
  viewAriaSystem:
    "{side}: Słońce pośrodku, Ziemia z nachyloną osią na swojej orbicie wokół Słońca, Księżyc na swojej orbicie wokół Ziemi.",
  viewAriaEarth: "{side}: Ziemia z nachyloną osią z bliska, Księżyc na swojej orbicie wokół Ziemi.",
  sideAbove: "widziany ukośnie z góry",
  sideBelow: "widziany ukośnie z dołu",
  sideEdge: "widziany z boku (w płaszczyźnie orbity Ziemi)",
  scaleNotTrue:
    "Nie w skali – powiększenie: Słońce ×{sun}, Ziemia i Księżyc ×{body}, odległość Ziemia–Księżyc ×{distance}",
  scaleTrue: "W skali",
  noWebgl:
    "Twoja przeglądarka nie może tu wyświetlić grafiki 3D (WebGL). Być może wyłączone jest przyspieszenie sprzętowe – w innej przeglądarce lub na innym urządzeniu model powinien się pojawić.",

  legendHeading: "Co pokazują linie",
  legendEarthOrbit: "Orbita Ziemi wokół Słońca (linia ciągła)",
  legendMoonOrbit: "Orbita Księżyca wokół Ziemi (linia przerywana)",
  legendAxis: "Oś Ziemi: linia przez biegun północny i południowy, wokół której Ziemia się obraca",

  viewHeading: "Widok",
  viewHelpHeading: "Jak poruszać widokiem",
  viewSystem: "Cały układ",
  viewEarth: "Ziemia z bliska",
  viewHintDrag: "Przeciąganie (myszą lub palcem): obracanie i przechylanie widoku",
  viewHintZoom:
    "Kółko myszy lub dwa palce: przybliżanie i oddalanie – tuż przy Ziemi zjeżdżasz dalej, aż na jej powierzchnię",
  viewHintKeys:
    "Klawiatura, gdy obraz jest zaznaczony: strzałki obracają (na Ziemi: rozglądanie się), + i − przybliżają i oddalają",
  viewHintPresets:
    "Przyciski na dole obrazu: cały układ, Ziemia z bliska albo stanie na Ziemi w twoim miejscu obserwacji",
  viewHintScale:
    "Im bliżej Ziemi, tym bardziej rozmiary zbliżają się do prawdziwej skali – etykieta w lewym górnym rogu obrazu pokazuje, jak bardzo są powiększone.",

  readoutWhen: "Data i godzina",
  readoutPhase: "Faza Księżyca",
  dateTime: "{date}, {time}",

  timeHeading: "Czas",
  play: "Puść czas",
  pause: "Zatrzymaj czas",
  speedLabel: "Szybkość",
  speedRealTime: "Czas rzeczywisty",
  speedHour: "1 godzina na sekundę",
  speedDay: "1 dzień na sekundę",
  speedWeek: "1 tydzień na sekundę",
  speedMonth: "30 dni na sekundę",
  dateLabel: "Data",
  timeLabel: "Godzina",
  now: "Teraz",
  timeZoneHint: "Data i godzina są podane w strefie czasowej twojego urządzenia.",

  phaseNew: "Nów",
  phaseWaxingCrescent: "Sierp przybywający",
  phaseFirstQuarter: "Pierwsza kwadra",
  phaseWaxingGibbous: "Księżyc przybywający",
  phaseFull: "Pełnia",
  phaseWaningGibbous: "Księżyc ubywający",
  phaseLastQuarter: "Ostatnia kwadra",
  phaseWaningCrescent: "Sierp ubywający",

  statusHeading: "Co jeszcze powstanie",
  statusText:
    "To objaśnienie jest w budowie. W kolejnym kroku: objaśnienia i podpisy do tego, co pokazuje model.",

  // Surface view (task 0029)
  viewSurface: "Stań na Ziemi",
  enlargeSky: "Powiększ Słońce i Księżyc",
  viewHintSurface:
    "Na Ziemi: przeciągnij, żeby się rozejrzeć; przybliżanie i oddalanie zmienia wycinek nieba, a dalsze oddalanie zabiera cię z powrotem w kosmos.",
  viewAriaDescent: "w drodze w dół do miejsca obserwacji: {place}.",
  viewAriaSurface:
    "widok z ziemi w miejscu {place}, spojrzenie na {direction}, {sky}: Słońce {sun}; Księżyc {moon}.",
  dirN: "północ",
  dirNE: "północny wschód",
  dirE: "wschód",
  dirSE: "południowy wschód",
  dirS: "południe",
  dirSW: "południowy zachód",
  dirW: "zachód",
  dirNW: "północny zachód",
  skyDay: "w dzień",
  skyTwilight: "o świcie lub zmierzchu",
  skyNight: "w nocy",
  scaleSkyEnlarged: "Nie w skali – Słońce i Księżyc powiększone ×{factor}",
  readoutSun: "Słońce",
  readoutMoon: "Księżyc",
  bodyAbove: "{alt} nad horyzontem, azymut {az} ({dir})",
  bodyBelow: "{alt} pod horyzontem, azymut {az} ({dir})",
  placeLabel: "Miejsce obserwacji",
  placeCustom: "Inne miejsce",
  placeHint:
    "Miejsce określa widok z ziemi i położenie Słońca i Księżyca. Zapisuje się w twojej przeglądarce i obowiązuje też na stronie o drodze Księżyca.",
  termsHeading: "Co oznaczają te kąty",
  termAltitude: "Wysokość",
  termAltitudeDef:
    "Kąt między Słońcem lub Księżycem a horyzontem: 0° leży na horyzoncie, 90° dokładnie nad tobą. Pod horyzontem ciała nie widać z twojego miejsca.",
  termAzimuth: "Azymut",
  termAzimuthDef:
    "Kierunek świata liczony zgodnie z ruchem wskazówek zegara od północy: północ 0°, wschód 90°, południe 180°, zachód 270°.",
  refractionNote:
    "Słońce i Księżyc są tu pokazane w swoim położeniu geometrycznym, bez załamania światła w powietrzu (refrakcji): przy horyzoncie w rzeczywistości widać je mniej więcej pół stopnia wyżej.",
  legendObserver: "Czerwona kropka na Ziemi: twoje miejsce obserwacji",
  legendHorizon: "Na Ziemi: horyzont z kierunkami świata",
  legendGrid: "Na Ziemi: linie na wysokości 30° i 60°",
} satisfies OrreryCatalog;
