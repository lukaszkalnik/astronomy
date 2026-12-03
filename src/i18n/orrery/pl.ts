import type { OrreryCatalog } from "./index.ts";

/** 3D model of Sun, Earth and Moon (orrery) – Polish. */
export default {
  title: "Słońce, Ziemia i Księżyc w 3D",
  ogTitle: "Słońce, Ziemia i Księżyc jako model 3D",
  description:
    "Model 3D Słońca, Ziemi i Księżyca w ich prawdziwych położeniach: puść czas i zobacz, jak mijają dni, miesiące i rok.",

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
    "Nie w skali – powiększenie względem odległości Słońce–Ziemia: Słońce ×{sun}, Ziemia i Księżyc ×{body}, odległość Ziemia–Księżyc ×{distance}",
  scaleTrue: "W skali",
  noWebgl:
    "Twoja przeglądarka nie może tu wyświetlić grafiki 3D (WebGL). Być może wyłączone jest przyspieszenie sprzętowe – w innej przeglądarce lub na innym urządzeniu model powinien się pojawić.",
  noWebglOthers: "Te objaśnienia działają bez grafiki 3D:",

  legendHeading: "Co pokazują linie",
  legendEarthOrbit:
    "Orbita Ziemi wokół Słońca (linia ciągła). Z bliska widać tylko jej odcinek przy Ziemi – dalej linia zanika.",
  legendMoonOrbit: "Orbita Księżyca wokół Ziemi (linia przerywana)",
  legendAxis: "Oś Ziemi: linia przez biegun północny i południowy, wokół której Ziemia się obraca",

  viewHeading: "Widok",
  viewHelpHeading: "Jak poruszać widokiem",
  viewSystem: "Cały układ",
  viewEarth: "Ziemia z bliska",
  viewHintDrag: "Przeciąganie (myszą lub palcem): obracanie i przechylanie widoku",
  viewHintKeys:
    "Klawiatura, gdy obraz jest zaznaczony: strzałki obracają (na Ziemi: rozglądanie się), + i − przybliżają i oddalają",
  viewHintPresets:
    "Przyciski na dole obrazu: cały układ, Ziemia z bliska albo stanie na Ziemi w twoim miejscu obserwacji",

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
  phaseShortWaxing: "przybywa",
  phaseShortWaning: "ubywa",
  phaseIconAria: "{phase}, tarcza oświetlona w {percent}",

  // Surface view (task 0029)
  viewSurface: "Stań na Ziemi",
  enlargeSky: "Zawsze powiększaj Słońce i Księżyc",
  viewHintSurface:
    "Na Ziemi: przeciągnij, żeby się rozejrzeć; przybliżanie i oddalanie zmienia wycinek nieba. Oddalaj dalej zdecydowanie, a wzniesiesz się z powrotem w kosmos; krótkie oddalenie zostawia cię na ziemi.",
  viewHintWide:
    "Przy największym oddaleniu widzisz ponad połowę horyzontu – na przykład od wschodu przez południe po zachód – jak przez obiektyw typu rybie oko. Dlatego horyzont wydaje się zakrzywiony, gdy patrzysz w górę; w rzeczywistości jest poziomy.",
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

  // Header, view help (final texts, task 0030)
  eyebrow: "Model 3D",
  viewHintZoom:
    "Kółko myszy nad rysunkiem lub dwa palce: przybliżanie i oddalanie – tuż przy Ziemi zjeżdżasz dalej, aż na jej powierzchnię. Obok rysunku kółko przewija stronę jak zwykle.",

  // Labels in the figure, things to try, what the model shows (task 0030)
  labelSun: "Słońce",
  labelEarth: "Ziemia",
  labelMoon: "Księżyc",
  labelAxis: "Oś Ziemi",
  labelEarthOrbit: "Orbita Ziemi (ekliptyka)",
  labelMoonOrbit: "Orbita Księżyca",
  labelTerminator: "Granica dnia i nocy",
  labelObserver: "Twoje miejsce",
  tryHeading: "Wypróbuj",
  tryIntro:
    "Każdy przycisk wybiera widok i prędkość, a potem puszcza czas. Zatrzymasz go w każdej chwili przyciskiem „Zatrzymaj czas”.",
  tryDayHeading: "Jeden dzień: Ziemia się obraca",
  tryDayText:
    "Ziemia obraca się wokół swojej osi raz na 24 godziny. Z boku widać granicę dnia i nocy jako linię na Ziemi. Gdy twoje miejsce – czerwona kropka – przechodzi przez nią na stronę dzienną, wschodzi dla ciebie Słońce; gdy przechodzi na stronę nocną, Słońce zachodzi.",
  tryDaySpace: "Zobacz z kosmosu",
  tryDayGround: "Zobacz z ziemi",
  tryMonthHeading: "Jeden miesiąc: fazy Księżyca",
  tryMonthText:
    "Księżyc okrąża Ziemię mniej więcej w miesiąc. Z góry widać, że połowa Księżyca zwrócona do Słońca jest zawsze oświetlona. Z Ziemi widzimy raz więcej, raz mniej tej jasnej połowy – zależnie od położenia Księżyca. To właśnie fazy Księżyca. Fazę podajemy też pod rysunkiem.",
  tryMonthButton: "Zobacz orbitę Księżyca z góry",
  tryYearHeading: "Jeden rok: pory roku",
  tryYearText:
    "Oś Ziemi jest nachylona i przez cały rok wskazuje ten sam kierunek w przestrzeni. Dlatego w czerwcu półkula północna jest nachylona ku Słońcu – jest tam lato – a w grudniu półkula południowa.",
  tryYearButton: "Zobacz jeden rok",
  tryYearLink: "Zachód słońca: dlaczego trwa dłużej lub krócej zależnie od pory roku",
  tryNodesHeading: "18,6 roku: orbita Księżyca się obraca",
  tryNodesText:
    "Orbita Księżyca jest nachylona o około 5° do orbity Ziemi. Jej dwa węzły (zob. niżej) obiegają całe koło w 18,6 roku – dlatego w niektórych latach Księżyc wznosi się na niebie wyżej niż w innych. W modelu nachylenie nie jest przesadzone, więc jest małe: przycisk pokazuje Ziemię niemal dokładnie z boku.",
  tryNodesButton: "Zobacz 18,6 roku",
  tryNodesLink: "Droga Księżyca: jak wysoko Księżyc wznosi się w tych latach",
  seeHeading: "Co pokazuje model",
  termsSceneHeading: "Pojęcia na rysunku",
  termEcliptic: "Ekliptyka",
  termEclipticDef:
    "Płaszczyzna, w której Ziemia obiega Słońce (na rysunku: orbita Ziemi). Widziane z Ziemi Słońce w ciągu roku wędruje wzdłuż ekliptyki przez gwiazdozbiory.",
  termAxis: "Oś Ziemi",
  termAxisDef:
    "Wyobrażona linia przez biegun północny i południowy, wokół której Ziemia obraca się raz na dobę. Jest nachylona o około 23,4° względem prostopadłej do ekliptyki i zawsze wskazuje ten sam kierunek – w stronę Gwiazdy Polarnej.",
  termTerminator: "Granica dnia i nocy (terminator)",
  termTerminatorDef:
    "Linia oddzielająca oświetloną przez Słońce połowę Ziemi (lub Księżyca) od ciemnej. Kto na niej stoi, widzi wschód lub zachód Słońca.",
  termMoonOrbit: "Orbita Księżyca",
  termMoonOrbitDef:
    "Księżyc obiega Ziemię w około 27,3 dnia. Tę samą fazę pokazuje znowu dopiero po około 29,5 dnia, bo w tym czasie Ziemia przesunęła się dalej po swojej orbicie wokół Słońca.",
  termNodes: "Węzły",
  termNodesDef:
    "Dwa punkty, w których orbita Księżyca przecina płaszczyznę ekliptyki. Zaćmienie Słońca lub Księżyca zdarza się tylko wtedy, gdy nów lub pełnia wypada blisko węzła.",
  termPhase: "Faza Księżyca",
  termPhaseDef:
    "Jaką część oświetlonej połowy Księżyca widzimy z Ziemi: od nowiu (nic) przez kwadry do pełni (całość).",
  termStars: "Gwiazdy",
  termStarsDef:
    "Z ziemi nocą widzisz około 100 najjaśniejszych gwiazd, w tym Oriona, Wielki Wóz, Kasjopeję i Krzyż Południa. O zmierzchu najjaśniejsze pojawiają się jako pierwsze. Ich położenie na niebie jest prawdziwe.",
  // Planets (task 0037)
  planetMercury: "Merkury",
  planetVenus: "Wenus",
  planetMars: "Mars",
  planetJupiter: "Jowisz",
  planetSaturn: "Saturn",
  readoutPlanets: "Planety",
  planetsAbove: "nad horyzontem: {list}",
  planetsNone: "żadnej nad horyzontem",
  viewAriaPlanets: {
    one: "Na niebie świeci planeta {list}.",
    few: "Na niebie świecą planety {list}.",
    many: "Na niebie świecą planety {list}.",
    other: "Na niebie świecą planety {list}.",
  },
  termPlanets: "Planety",
  termPlanetsDef:
    "Merkurego, Wenus, Marsa, Jowisza i Saturna widać gołym okiem. Nie świecą same, lecz światłem odbitym od Słońca, i powoli wędrują na tle gwiazd wzdłuż ekliptyki. Po Księżycu Wenus i Jowisz są często najjaśniejszymi punktami na nocnym niebie.",
  scaleHeading: "Dlaczego model nie jest w skali",
  scaleText:
    "W rzeczywistości Słońce jest 109 razy szersze od Ziemi i oddalone od niej o 150 milionów km. Księżyc jest oddalony o 384 000 km, czyli około 30 średnic Ziemi. Z daleka Ziemia i Księżyc byłyby niewidocznie małe, a cała orbita Księżyca byłaby mniejsza od Słońca.",
  scaleEnlarged:
    "Z daleka Słońce, Ziemia i Księżyc są narysowane w powiększeniu, a Księżyc dalej od Ziemi. Plakietka w lewym górnym rogu rysunku podaje współczynniki. Współczynniki odnoszą się do odległości Słońce–Ziemia, która jest zawsze prawdziwa: „Słońce ×25” oznacza, że Słońce jest narysowane 25 razy większe, niż byłoby naprawdę przy tej odległości.",
  scaleCloser:
    "Im bliżej Ziemi jesteś, tym mniejsze są współczynniki. Blisko Ziemi wszystkie rozmiary są prawdziwe.",
  scaleGround:
    "Na ziemi w szerokim widoku Słońce i Księżyc są powiększone, żeby było widać fazę Księżyca. Gdy przybliżysz widok, oba zmaleją do prawdziwej wielkości: około pół stopnia. Z przyciskiem „Zawsze powiększaj Słońce i Księżyc” pozostają co najmniej pięciokrotnie powiększone także po przybliżeniu.",
  scaleDirections:
    "Kierunki są zawsze prawdziwe, a Ziemia jest zawsze w prawdziwej odległości od Słońca.",
  scalePhase:
    "Ponieważ z daleka Księżyc jest narysowany dalej, światło Słońca pada na niego na rysunku nieco inaczej niż w rzeczywistości: w okolicy kwadr jego granica dnia i nocy może być przekrzywiona nawet o około 13°. Faza Księżyca pod rysunkiem jest zawsze prawdziwa.",
  speedHeading: "Dlaczego przy dużej prędkości Ziemia dziwnie się obraca",
  speedText:
    "Przy „1 tydzień” i „30 dni na sekundę” Ziemia obraca się 7–30 razy na sekundę – częściej, niż ekran pokazuje nowe obrazy. Jej obrót wygląda wtedy przypadkowo, a nawet jakby do tyłu, jak koła dyliżansu na filmie.",
} satisfies OrreryCatalog;
