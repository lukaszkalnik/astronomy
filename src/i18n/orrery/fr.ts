import type { OrreryCatalog } from "./index.ts";

/** 3D model of Sun, Earth and Moon (orrery) – French. Narrow no-break space (U+202F) before : ; ? ! and inside « ». */
export default {
  title: "Soleil, Terre et Lune en 3D",
  ogTitle: "Le Soleil, la Terre et la Lune en maquette 3D",
  description:
    "Une maquette 3D du Soleil, de la Terre et de la Lune, en cours de construction – pour l’instant, elle montre une sphère de test qui tourne.",

  eyebrow: "Maquette 3D · en construction",
  heading: "Soleil, Terre et Lune en 3D",
  standfirst:
    "Ici naîtra une maquette dans laquelle on pourra zoomer de l’espace jusqu’à la surface de la Terre. Pour l’instant, elle ne montre qu’une sphère de test.",

  figureHeading: "Image de test",
  sceneAriaSpinning:
    "Image de test de la maquette 3D\u202f: une sphère éclairée par la gauche, avec méridiens et parallèles, qui tourne autour de son axe incliné.",
  sceneAriaPaused:
    "Image de test de la maquette 3D\u202f: une sphère éclairée par la gauche, avec méridiens et parallèles et un axe incliné\u202f; la rotation est arrêtée.",
  spinPause: "Arrêter la rotation",
  spinPlay: "Reprendre la rotation",
  noWebgl:
    "Votre navigateur ne peut pas afficher de graphismes 3D (WebGL) ici. L’accélération matérielle est peut-être désactivée – la maquette devrait s’afficher dans un autre navigateur ou sur un autre appareil.",

  statusHeading: "Ce qui reste à venir",
  statusText: "Cette explication est en construction. Prochaines étapes :",
  statusSpace: "Le Soleil, la Terre et la Lune à leurs vraies positions, avec leurs orbites.",
  statusCamera: "Tourner, incliner et zoomer à la souris, au doigt ou au clavier.",
  statusSurface: "La vue du ciel depuis un lieu sur la Terre.",
} satisfies OrreryCatalog;
