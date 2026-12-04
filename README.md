# Mondbahn am Himmel

[![CI](https://github.com/lukaszkalnik/astronomy/actions/workflows/ci.yml/badge.svg)](https://github.com/lukaszkalnik/astronomy/actions/workflows/ci.yml)
[![Deploy](https://github.com/lukaszkalnik/astronomy/actions/workflows/deploy.yml/badge.svg)](https://github.com/lukaszkalnik/astronomy/actions/workflows/deploy.yml)

Live: **https://lukaszkalnik.github.io/astronomy/**

Interaktive Erklärseiten zu Sonne, Erde und Mond. Die Startseite jeder Sprache (`/{lang}/`) ist das 3D-Modell „Sonne, Erde, Mond in 3D“ (Task 0044); die Mondbahn-Seite `/{lang}/moon-path.html` zeigt, wie hoch Mond und Sonne im Lauf eines Tages, eines Jahres und des 18,6-Jahre-Zyklus stehen.

Sprachen: Deutsch, Englisch, Französisch, Polnisch – unter `/de/`, `/en/`, `/fr/`, `/pl/`. Die Startadresse leitet in die Sprache des Browsers weiter (sonst Englisch); Datum, Uhrzeit und Zahlen folgen der Region des Browsers (z. B. en-US oder en-GB).

- Die Seiten entstehen beim Build aus Vorlagen (`src/pages/*/page.html`) und den Texten in `src/i18n/` (siehe CLAUDE.md, „Localization“); Code in TypeScript unter `src/pages/moon-path/` (Seite) und `src/lib/astro/` (Rechnung). Zum Anschauen `npm run dev` (siehe Development).
- `sunEcliptic()` / `moonEcliptic()` berechnen Sonnen- und Mondposition (vereinfachte Bahnformeln nach Schlyter; gegen JPL Horizons geprüft: Sonne ≤ 0,03°, Mond ≤ 0,04°, Phasenzeiten ≤ 7 min), `sunMoonPosition()` daraus Höhe und Richtung am Ort. Modelle, Quellen und Genauigkeit: [`src/lib/astro/README.md`](src/lib/astro/README.md).
- `findLunarPhase()` sucht Voll- und Neumondzeitpunkte.
- Uhrzeiten in der Zeitzone des Geräts, Orte in `src/pages/shared/location.ts`. Der gewählte Ort bleibt im Browser gespeichert (`localStorage`, verlässt das Gerät nicht) und gilt auch im 3D-Modell.
- Teilbare Links: Die Adresszeile folgt der Ansicht (`?d=2026-12-15T20:00Z&place=cologne` oder `&lat=50.94&lon=6.96`; `d` in UTC, ohne `Z` in der Zeitzone des Geräts; „Jetzt“ nimmt `d` wieder heraus), „Link zu dieser Ansicht kopieren“ kopiert sie. Auf der Sonnenuntergangsseite: `?lat=51&day=172&view=0.5` (Breite 0…72°, Tag im Jahr, Kamera der Himmelskugel 0…1). Ungültige Werte werden ignoriert. Ein Ort aus einem Link wird nicht als eigener Ort gespeichert.

## Sonnenuntergang

`/{lang}/sunset.html` zeigt, warum der Sonnenuntergang je nach Jahreszeit und Breitengrad unterschiedlich lange dauert: Erdbahn (ziehbar), die Grafik „Eine Neigung, zwei Wege“ (ein Kamera-Regler führt von der Seitenansicht, in der beide Tagesbahnen gleich geneigt sind, hinein bis hinter den Beobachter; Pfeile zerlegen die Bewegung am Untergangspunkt in „bergab“ und „seitwärts“, Fenster zeigen per Sichtlinie die Spur der Sonne und den wahren Schnittwinkel γ) und ein Horizontblick, in dem zwei Sonnen gleichzeitig untergehen. Code unter `src/pages/sunset/` (Canvas-Zeichnungen, Animation, Bedienung) und `src/lib/astro/` (`solarDeclinationDeg()`, `sunsetGeometry()`: Schnittwinkel, Höhenrate und Dauer des Untergangs, rein geometrisch ohne Refraktion).

## Sonne, Erde, Mond in 3D

`/{lang}/` (die Startseite, Task 0044) ist ein 3D-Modell von Sonne, Erde und Mond, in dem man vom Weltall bis auf die Erdoberfläche zoomt (Epic, Tasks 0025–0030, Nacharbeiten 0036, Planeten 0037, ruhige Bewegung 0039, weiter Blick am Boden 0040). Die Weltraumansicht zeigt Sonne, Erde (mit Karte von Natural Earth, geneigter Achse und Nachtseite) und Mond an ihren wirklichen Positionen, mit Erd- und Mondbahn; Größen und Erde–Mond-Abstand sind vergrößert, ein Hinweis nennt die Faktoren (gemessen am Abstand Sonne–Erde, der immer stimmt). Die Zeit läuft wählbar schnell (Echtzeit bis 30 Tage pro Sekunde), Datum und Uhrzeit lassen sich einstellen (`?d=` im Link). Die Ansicht lässt sich mit Maus, Finger oder Tastatur drehen, kippen und stufenlos von außerhalb der Erdbahn bis auf wenige Erdradien an die Erde zoomen; dabei gehen die Größen nach und nach in den wahren Maßstab über. Knöpfe springen zum ganzen System oder nah an die Erde (Ansicht im Link: `&dist=…&az=…&el=…`). Weiter hineingezoomt (oder mit „Auf der Erde stehen“) landet man am gewählten Ort und sieht Sonne und Mond über den Himmel ziehen – ganz herausgezoomt in einer Fischaugen-Ansicht (stereografische Projektion, 200° breit: Osten, Süden und Westen zugleich, auch auf dem Handy), hineingezoomt in normaler Perspektive: Horizont mit Himmelsrichtungen, Höhenlinien, Himmelsfarbe nach dem Sonnenstand (Dämmerungsglühen auf der Seite der Sonne), nachts die etwa 100 hellsten Sterne (Yale Bright Star Catalogue) und die fünf mit bloßem Auge sichtbaren Planeten Merkur bis Saturn (Bahnformeln nach Schlyter, gegen JPL Horizons geprüft: ≤ 0,03°), der Mond mit richtiger Phase; Ziehen schaut sich um (der Horizont kippt nie), Zoomen ändert den Ausschnitt; in der weiten Ansicht sind Sonne und Mond vergrößert, damit die Mondphase zu sehen ist (der Hinweis nennt den Faktor), hineingezoomt schrumpfen sie auf ihre wahre Größe, ein Schalter hält sie mindestens ×5 groß; die dunkle Seite des Mondes ist schwach zu sehen. Auf dem Weg nach unten läuft die Zeit höchstens eine Stunde pro Sekunde (zurück im All wieder wie vorher); zum Abheben muss man kräftig herauszoomen. Höhe und Azimut von Sonne und Mond stehen als Zahlen unter dem Bild (während die Zeit läuft zweimal pro Sekunde aktualisiert), die Mondphase als Bild mit „zunehmend“/„abnehmend“, dazu die Planeten über dem Horizont (ohne Refraktion, wie auf der Mondbahn-Seite; im Link: `&desc=…&laz=…&lalt=…&fov=…&place=…&big=1`, `fov` = Blickfeld quer über das Bild). Beschriftungen im Bild (Sonne, Erde, Mond, Erdachse, Erd- und Mondbahn, Tag-Nacht-Grenze, dein Ort; am Boden Sonne, Mond, Planeten, Himmelsrichtungen) weichen einander, den Himmelskörpern und den Knöpfen aus. Unter dem Bild: „Probier es aus“ mit Knöpfen für einen Tag (Erddrehung, aus dem All oder vom Boden), einen Monat (Mondphasen), ein Jahr (Jahreszeiten) und 18,6 Jahre (Knoten der Mondbahn), dazu ein Glossar der Begriffe und warum das Modell nicht maßstabsgetreu ist. Ohne WebGL erscheint ein kurzer Hinweis. Gezeichnet mit [three.js](https://threejs.org/) (einzige Laufzeitabhängigkeit der Seite, nur von dieser Seite geladen, als eigener Chunk). Code unter `src/pages/orrery/`.

## Datenschutz

`/{lang}/privacy.html` ist die Datenschutzerklärung (verbindlich auf Deutsch, Übersetzungen auf Englisch, Französisch, Polnisch), verlinkt im Fuß jeder Seite. Die Seite setzt keine Cookies, hat kein Tracking und lädt nichts von fremden Servern; nur der Hoster GitHub protokolliert IP-Adressen. Die Kontaktadresse steht nur in `src/content/contact.ts` und wird erst im Browser zusammengesetzt (Spam-Schutz). Ein Impressum gibt es vorerst nicht (Entscheidung des Betreibers, Task 0048).

## Development

Requires Node 22 (LTS, see `.nvmrc`). Setup and everyday commands:

```
npm ci            # install exact dependencies
npm run dev       # dev server with all pages (open /de/, /en/, … or / for the redirect)
npm run check     # lint + typecheck + unit tests – run before every commit
npm run build     # production build into dist/
npm run preview   # serve dist/
npm run test:e2e  # Playwright smoke + screenshot tests (builds first; once: npx playwright install chromium)
npm run test:visual:update  # regenerate screenshot baselines after an intended visual change
npm run bench     # performance benchmarks (e.g. the year figure's data)
```

Screenshot baselines (`tests/e2e/__screenshots__/`) exist for Linux/Chromium
only; on macOS and Windows the screenshot tests are left out. To regenerate them
exactly as CI renders, run the "Update screenshots" workflow (Actions → Run
workflow) and commit the PNGs from its artifact after reviewing them.

Every push and pull request runs the same checks in GitHub Actions
(`.github/workflows/ci.yml`: dependency audit, format check, lint, typecheck,
unit tests with coverage, build, Playwright E2E smoke tests on the built
`dist/`); coverage and `dist/` are uploaded as artifacts, the Playwright
report when E2E fails. Dependabot proposes weekly updates for npm packages and Actions.
Security & privacy rules for contributors are in CLAUDE.md.

## Deployment

Every push to `main` publishes the site to GitHub Pages
(https://lukaszkalnik.github.io/astronomy/) via
`.github/workflows/deploy.yml`: it runs the full CI workflow with
`BASE_PATH=/astronomy/`, and only if that passes deploys the built `dist/`
(Pages source: "GitHub Actions"). It can also be started by hand
(Actions → Deploy → Run workflow). To try the production build locally:
`BASE_PATH=/astronomy/ npm run build`, then
`BASE_PATH=/astronomy/ npm run preview` and open
http://localhost:4173/astronomy/.

Fonts are self-hosted (`src/styles/fonts/<family>.css`, files and SIL OFL
licences in `src/styles/fonts/`), so the pages make no requests to third-party servers.

The full command list, project rules and target architecture are in
[CLAUDE.md](CLAUDE.md); planned work is in [docs/Roadmap.md](docs/Roadmap.md).
