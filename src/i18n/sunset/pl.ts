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
    "Na niebie δ przesuwa dzienną drogę równolegle na północ lub na południe. W równonoc (około 20 marca i 23 września; odpowiadające im punkty orbity to punkt równonocy wiosennej i jesiennej) δ = 0, a dzień i noc trwają wszędzie tyle samo. W przesilenia (około 21 czerwca i 21 grudnia) δ osiąga ±23,44° – najdłuższy i najkrótszy dzień. Droga pozostaje okręgiem wokół osi świata – ale przecina horyzont w innym miejscu, a więc pod innym kątem.",
  angleHeading: "Kąt przecięcia",
  angleText1:
    "<strong>Kąt przecięcia γ</strong> to kąt między dzienną drogą a horyzontem w punkcie zachodu; lupa na sferze niebieskiej pokazuje go w powiększeniu. W równonoc droga jest najbardziej stroma: dokładnie <strong>90° − φ</strong>, gdzie φ to szerokość geograficzna (suwak powyżej). Ku przesileniom punkt zachodu przesuwa się na północny zachód lub południowy zachód, a kąt robi się coraz bardziej płaski. Położenie punktu zachodu opisuje <strong>A</strong>: kąt mierzony wzdłuż horyzontu od kierunku północnego w stronę zachodnią aż do punktu zachodu Słońca – w równonoc dokładnie 90°. (Azymut zachodu powyżej liczony jest od północy przez wschód i wynosi 360° − A.) Zatem:",
  angleText2:
    "Pod horyzont sprowadza Słońce tylko pionowa składowa ruchu po drodze. Reszta przesuwa je bokiem wzdłuż horyzontu — czas mija, a wysokość nie maleje.",
  minutesHeading: "Od kąta do minut",
  minutesText1:
    "Tarcza Słońca ma średnicę około <strong>32′ = 0,533°</strong> (32 minuty kątowe). Zachód trwa tyle, ile Słońce potrzebuje, by stracić dokładnie tyle wysokości. Tu h to wysokość Słońca, czyli jego kąt nad horyzontem, a t to czas; dh/dt mówi, o ile stopni na godzinę maleje wysokość (wiersz „Tempo spadku wysokości dh/dt” powyżej). Ziemia obraca się o 15° na godzinę, co zapisujemy 15°/h:",
  minutesText2:
    "Na równiku (φ = 0) cos φ = 1 – droga stoi tam zawsze prawie pionowo, a zachód jest krótki przez cały rok. W pobliżu kół podbiegunowych (zobacz rysunek Ziemi powyżej) sin γ dąży do zera: Słońce sunie wzdłuż horyzontu, zamiast go przeciąć.",
  footer:
    "Wszystkie wartości są czysto geometryczne, dla środka tarczy Słońca na kulistej Ziemi bez atmosfery. W praktyce zachód trwa nieco dłużej: refrakcja, czyli załamanie światła w powietrzu, podnosi obraz Słońca przy horyzoncie o dobre 0,5° i rozciąga tarczę w pionie. Znaczenie mają też mimośród orbity (orbita Ziemi nie jest dokładnym okręgiem, lecz lekką elipsą) i wysokość obserwatora – nie zmieniają jednak rzędu wielkości.",
  skyEquator: "RÓWNIK NIEBIESKI",
  skySelectedDay: "WYBRANY DZIEŃ",
  skyHorizon: "HORYZONT",
  sphereCaption:
    "Sfera niebieska to wyobrażona kula wokół ciebie, na której widzimy Słońce i gwiazdy; płaska tarcza pośrodku to twój horyzont. Oś świata to przedłużenie osi Ziemi na niebo – wokół niej całe niebo pozornie obraca się raz na dobę. Turkusowa: dzienna droga Słońca w równonoc. Leży dokładnie na równiku niebieskim, czyli równiku Ziemi przeniesionym na niebo. Różowa: dzienna droga w wybranym dniu. Ramka w prawym dolnym rogu pokazuje bez zniekształceń kąt γ, pod którym droga przecina horyzont.",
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
  skyAria:
    "Sfera niebieska wokół ciebie, obserwatora, z dziennymi drogami Słońca. Przeciągnij, aby obrócić widok; suwak powiększenia poniżej oddala obraz aż do całej Ziemi w kosmosie.",
  zoomLabel: "Powiększenie",
  zoomEarth: "Ziemia w kosmosie",
  zoomSky: "Twoje niebo",
  earthAxis: "OŚ ZIEMI",
  earthEquator: "RÓWNIK",
  earthYou: "TY",
  earthNight: "NOC",
  earthSunlight: "ŚWIATŁO SŁOŃCA",
  earthSphereNote: "SFERA NIEBIESKA POGLĄDOWO",
  zoomCaption:
    "Po oddaleniu („Ziemia w kosmosie”): mała kula leży na Ziemi tam, gdzie stoisz (znacznik „TY”, na szerokości φ). Twój horyzont to płaszczyzna, która dotyka Ziemi w tym punkcie. Oś świata jest równoległa do osi Ziemi, a równik niebieski – do płaszczyzny równika Ziemi; dlatego oś świata wznosi się nad twoim horyzontem dokładnie o φ. Światło i cień odpowiadają wybranemu dniowi. Obraz obraca się razem z Ziemią, więc tutaj to światło słoneczne okrąża Ziemię: gdy tylko twoje miejsce znajdzie się po stronie nocnej, Słońce u ciebie zachodzi. Sfera niebieska jest narysowana o wiele za mała – w rzeczywistości jest nieskończenie daleko i taka sama dla każdego miejsca na Ziemi.",
  // Look at the sunset point (task 0032)
  faceSet: "Patrz na punkt zachodu",
  skyTangentPlane: "PŁASZCZYZNA STYCZNA",
  skyOnScreen: "NA EKRANIE {angle}°",
  skyOnScreenTrue: "NA EKRANIE {angle}° = γ",
  faceCaption:
    "Dlaczego kąt w punkcie zachodu wygląda na sferze inaczej niż w lupie kąta? Kąt przecięcia γ leży w <strong>płaszczyźnie stycznej</strong>: płaszczyźnie, która dotyka sfery niebieskiej w punkcie zachodu. Gdy przeciągasz sferę albo naciskasz „Patrz na punkt zachodu”, widać ją jako jasny kwadrat. Oglądany z ukosa kwadrat zmienia się w przekrzywiony czworokąt, a każdy kąt w nim wygląda na zniekształcony – większy lub mniejszy niż γ (wartość „NA EKRANIE” obok łuku). Przycisk obraca widok, aż ze środka sfery patrzysz prosto na punkt zachodu – tak jak wtedy, gdy stoisz i odprowadzasz wzrokiem zachodzące Słońce. Wtedy kwadrat znów jest kwadratem, a kąt na ekranie wynosi dokładnie γ. Ten sam widok pokazuje wyścig poniżej – dlatego drogi przecinają tam horyzont pod prawdziwym kątem γ. (Różowe słońce biegnie tam w lustrzanym odbiciu w lewo, żeby oba łatwo odróżnić.)",
  // Rotation and frame of reference (task 0033)
  spinPause: "Zatrzymaj obrót",
  spinPlay: "Wznów obrót",
  frameLabel: "Nieruchome na obrazie:",
  frameEarth: "Ziemia",
  frameSun: "Słońce",
  frameCaption:
    "Co stoi w miejscu? <strong>Układ odniesienia</strong> mówi, z jakiego miejsca opisujemy ruch. Przy „Nieruchome na obrazie: Ziemia” (jak opisano wyżej) Ziemia stoi w miejscu, a światło słoneczne okrąża ją raz na dobę – tak przeżywamy to na powierzchni Ziemi. Przy „Słońce” światło stoi w miejscu, a Ziemia obraca się raz na dobę wokół własnej osi; twoje miejsce razem z horyzontem i małą sferą niebieską przesuwa się przy tym po swoim równoleżniku. Światło słoneczne pada wtedy zawsze z lewej strony, a oś Ziemi pochyla się – zależnie od pory roku – ku Słońcu albo od niego; przeciąganie w górę lub w dół przechyla obraz wokół kierunku promieni słonecznych. Oba opisy przedstawiają ten sam ruch, tylko z innego punktu widzenia. Wybór dotyczy widoku z oddali; „Twoje niebo” zawsze pokazuje widok z miejsca, w którym stoisz. „Zatrzymaj obrót” zatrzymuje dobowy obrót na tej grafice; wyścig poniżej ma własny przycisk.",
} satisfies SunsetCatalog;
