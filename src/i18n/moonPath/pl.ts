import type { MoonPathCatalog } from "./index.ts";

/** Moon path page – Polish. */
export default {
  title: "Droga Księżyca na niebie",
  description:
    "Jak wysoko są dziś Słońce i Księżyc, jak zmienia się to w ciągu roku i w 18,6-letnim cyklu? Interaktywny widok nieba dla twojego miejsca.",

  heading: "Jak wysoko jest dziś Księżyc?",
  lede: "Księżyc wędruje po niebie prawie tą samą drogą co Słońce, tylko w ciągu miesiąca zamiast roku. Dlatego zimą Księżyc w pełni wspina się wysoko, a latem pozostaje nisko. Ustaw datę i godzinę i przekonaj się.",

  skyAriaNow: "{sky} — {when}: Księżyc {moon}, Słońce {sun}.",
  phaseAriaNow: "Faza Księżyca: {phase}",
  skyAria:
    "Niebo od północy przez południe z powrotem do północy, z dzienną drogą Słońca i Księżyca",
  skyMoonAlt: "Księżyc {deg}",
  skyMoonBelow: "Księżyc pod horyzontem",
  skyWindowFrom: "od {when}",
  skyWindowTo: "do {when}",
  weekdayTime: "{weekday} {time}",

  dateLabel: "Data",
  placeLabel: "Miejsce",
  timeLabel: "Godzina",
  dayOfYearLabel: "Dzień roku",
  prevFull: "‹ Pełnia",
  nextFull: "Pełnia ›",
  minusDay: "−1 dzień",
  plusDay: "+1 dzień",
  play: "Odtwarzaj dni",
  stop: "Zatrzymaj",
  now: "Teraz",
  latLabel: "Szerokość geograficzna:",
  latNorth: "{lat}° szer. pn.",
  latSouth: "{lat}° szer. pd.",
  customLatitude: "Własna szerokość",
  when: "{date}, godz. {time}",

  placeCologne: "Kolonia",
  placeGliwice: "Gliwice",
  placeNorthCape: "Przylądek Północny",
  placeRome: "Rzym",
  placeCairo: "Kair",
  placeQuito: "Równik (Quito)",
  placeSydney: "Sydney",

  phaseAria: "Faza Księżyca",
  moonMaxCaption: "Najwyższe położenie Księżyca tego dnia",
  moonMaxAt: "o godz. {time}",
  moonNeverRises: "Tego dnia Księżyc nie wschodzi",
  moonNowLabel: "Księżyc teraz",
  phaseLabel: "Faza",
  sunNoonLabel: "Słońce w południe",
  sunNowLabel: "Słońce teraz",
  nextFullLabel: "Następna pełnia",
  altitudeUp: "{deg} nad horyzontem",
  belowHorizon: "pod horyzontem",
  phaseWithPercent: "{phase}, {percent}",

  phaseNew: "Nów",
  phaseWaxingCrescent: "Sierp przybywający",
  phaseFirstQuarter: "Pierwsza kwadra",
  phaseWaxingGibbous: "Księżyc przybywający",
  phaseFull: "Pełnia",
  phaseWaningGibbous: "Księżyc ubywający",
  phaseLastQuarter: "Ostatnia kwadra",
  phaseWaningCrescent: "Sierp ubywający",

  tipFullMoons:
    "Przeskakuj przyciskiem „Pełnia ›” przez cały rok: w grudniu Księżyc w pełni stoi wysoko, w czerwcu nisko nad południem.",
  tipPlay:
    "„Odtwarzaj dni” pokazuje, jak w ciągu czterech tygodni Księżyc przechodzi od wysokiego do niskiego położenia i z powrotem.",
  tipNorthCape: "Wybierz Przylądek Północny: tam letnia pełnia czasem w ogóle nie wschodzi.",

  yearHeading: "Rok Księżyca na jednym obrazku",
  yearText:
    "Każda kropka to najwyższe położenie Księżyca w danym dniu – im jaśniejsza, tym pełniejszy Księżyc. Duże kółka to pełnie. Leżą zawsze naprzeciw linii Słońca: wysoko, gdy Słońce jest nisko.",
  legendMoonDailyMax: "Księżyc, najwyżej w ciągu dnia",
  legendFullMoon: "Pełnia",
  legendSunNoon: "Słońce w południe",
  yearAria: "Najwyższe położenie Księżyca i Słońca w ciągu roku",
  yearTip: "Wskazówka: dotknij wykresu, aby przejść do tego dnia.",

  cycleHeading: "Rytm 18,6 roku",
  legendMoonRange: "Księżyc: najwyżej i najniżej w miesiącu",
  legendSunSeasons: "Słońce: lato i zima",
  cycleAria: "Zakres wysokości Księżyca w latach 2015–2040",
  majorStandstill: "wielkie lunistycjum {year}",
  majorStandstillShort: "wielkie {year}",
  minorStandstill: "małe lunistycjum {year}",
  minorStandstillShort: "małe {year}",
  accuracyNote:
    "Obliczone uproszczonymi wzorami orbitalnymi, z dokładnością do około pół stopnia, bez załamania światła w atmosferze przy horyzoncie. Godziny w strefie czasowej twojego urządzenia.",
  // Structured explanations (task 0035)
  readHeading: "Jak czytać obraz nieba",
  readAltTerm: "Wysokość",
  readAltDef:
    "Kąt między Księżycem lub Słońcem a horyzontem: 0° to horyzont, 90° – punkt dokładnie nad tobą. Linie pomocnicze na 30° i 60° ułatwiają odczyt.",
  readDotsTerm: "Kropki na linii Księżyca",
  readDotsDef:
    "Gdzie jest Księżyc o każdej pełnej godzinie, od 12 godzin wstecz do 12 godzin naprzód. O północy dopisany jest dzień tygodnia.",
  readSeamTerm: "Przerywana pionowa linia",
  readSeamDef:
    "Tu spotykają się początek i koniec tego okna czasowego. Linia Księżyca jest tam przerwana, bo Księżyc w międzyczasie przesunął się wyżej lub niżej.",
  readSunTerm: "Pomarańczowa przerywana krzywa",
  readSunDef: "Droga Słońca tego dnia.",
  cycleText:
    "Orbita Księżyca wokół Ziemi jest nachylona o nieco ponad 5° do orbity Ziemi wokół Słońca, a to nachylenie powoli obraca się raz na 18,6 roku. Raz wzmacnia ono comiesięczne wznoszenie się i opadanie Księżyca, raz je osłabia. Dlatego różnica między najwyżej i najniżej stojącym Księżycem bywa ogromna, a bywa mała.",
  termMajorStandstill: "Wielkie lunistycjum",
  defMajorStandstill:
    "Okres, w którym różnica między najwyżej i najniżej stojącym Księżycem jest największa (zaznaczony na wykresie). Księżyc wznosi się wtedy wyżej i schodzi niżej, niż Słońce kiedykolwiek.",
  termMinorStandstill: "Małe lunistycjum",
  defMinorStandstill: "Okres, w którym ta różnica jest najmniejsza.",
} satisfies MoonPathCatalog;
