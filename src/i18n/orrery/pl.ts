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
    "Słońce, Ziemia i Księżyc stoją tu tam, gdzie naprawdę są w wybranej chwili. Puść czas: Ziemia się obraca, Księżyc krąży wokół Ziemi, a oba ciała wędrują wokół Słońca.",

  figureHeading: "Słońce, Ziemia i Księżyc w przestrzeni",
  sceneAria:
    "Model 3D w chwili: {when}, widziany ukośnie z góry: Słońce pośrodku, Ziemia z nachyloną osią na swojej orbicie wokół Słońca, Księżyc na swojej orbicie wokół Ziemi. Faza Księżyca: {phase}. {scale} {motion}",
  sceneAriaPlaying: "Czas płynie.",
  sceneAriaPaused: "Czas jest zatrzymany.",
  scaleNotTrue:
    "Nie w skali – powiększenie: Słońce ×{sun}, Ziemia i Księżyc ×{body}, odległość Ziemia–Księżyc ×{distance}",
  scaleTrue: "W skali",
  noWebgl:
    "Twoja przeglądarka nie może tu wyświetlić grafiki 3D (WebGL). Być może wyłączone jest przyspieszenie sprzętowe – w innej przeglądarce lub na innym urządzeniu model powinien się pojawić.",

  legendHeading: "Co pokazują linie",
  legendEarthOrbit: "Orbita Ziemi wokół Słońca (linia ciągła)",
  legendMoonOrbit: "Orbita Księżyca wokół Ziemi (linia przerywana)",
  legendAxis: "Oś Ziemi: linia przez biegun północny i południowy, wokół której Ziemia się obraca",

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
  statusText: "To objaśnienie jest w budowie. W kolejnych krokach:",
  statusCamera: "Obracanie, przechylanie i przybliżanie myszą, palcem lub klawiaturą.",
  statusSurface: "Widok nieba z wybranego miejsca na Ziemi.",
  statusExplain: "Objaśnienia i podpisy do tego, co pokazuje model.",
} satisfies OrreryCatalog;
