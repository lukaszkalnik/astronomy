import type { OrreryCatalog } from "./index.ts";

/** 3D model of Sun, Earth and Moon (orrery) – Polish. */
export default {
  title: "Słońce, Ziemia i Księżyc w 3D",
  ogTitle: "Słońce, Ziemia i Księżyc jako model 3D",
  description:
    "Model 3D Słońca, Ziemi i Księżyca, który dopiero powstaje: na razie pokazuje obracającą się kulę testową.",

  eyebrow: "Model 3D · w budowie",
  heading: "Słońce, Ziemia i Księżyc w 3D",
  standfirst:
    "Tu powstaje model, w którym można będzie przybliżać widok od przestrzeni kosmicznej aż do powierzchni Ziemi. Na razie pokazuje tylko kulę testową.",

  figureHeading: "Obraz testowy",
  sceneAriaSpinning:
    "Obraz testowy modelu 3D: kula oświetlona z lewej strony, z południkami i równoleżnikami, obracająca się wokół nachylonej osi.",
  sceneAriaPaused:
    "Obraz testowy modelu 3D: kula oświetlona z lewej strony, z południkami i równoleżnikami oraz nachyloną osią; obrót jest zatrzymany.",
  spinPause: "Zatrzymaj obrót",
  spinPlay: "Wznów obrót",
  noWebgl:
    "Twoja przeglądarka nie może tu wyświetlić grafiki 3D (WebGL). Możliwe, że przyspieszenie sprzętowe jest wyłączone – w innej przeglądarce lub na innym urządzeniu model powinien się pojawić.",

  statusHeading: "Co jeszcze powstanie",
  statusText: "To objaśnienie jest w budowie. W kolejnych krokach:",
  statusSpace: "Słońce, Ziemia i Księżyc w ich prawdziwych położeniach, razem z orbitami.",
  statusCamera: "Obracanie, przechylanie i przybliżanie myszą, palcem lub klawiaturą.",
  statusSurface: "Widok nieba z wybranego miejsca na Ziemi.",
} satisfies OrreryCatalog;
