# 0023 – Explain astronomy terms in text and figures (+ season chip fix)

- **Status:** done
- **Phase:** 1
- **Depends on:** 0022
- **Estimate:** M

## Goal
Owner: "Explain astronomical terms which may be unclear to the general
public, like celestial equator. Use a picture or mark it in a figure where it
appears." Also: the owner delegated the review of texts and screenshots of
0008/0022 to Claude.

## Requirements
1. Audit both pages for terms a lay reader may not know; explain each at its
   first appearance in plain words in all four languages.
2. Mark a term in the figure where it appears; where no figure shows it, add
   a small picture.
3. Rule in CLAUDE.md.

## Acceptance criteria
- [x] Sunset sphere: labels CELESTIAL EQUATOR (on the equinox path, which lies
      on it), SELECTED DAY, HORIZON; caption under the figure explaining
      celestial sphere, horizon, celestial axis, celestial equator, colours,
      close-up of γ
- [x] New SVG figure (sunset prose): Earth at the June solstice, side view –
      sunlight, axis and ε, equator, tropics, polar circles, night side; caption
- [x] Text: daily path (standfirst); equinox / solstice with dates, March/September
      equinox points (tiltText2); polar circles → figure (minutesText2);
      refraction and orbital eccentricity (footer); moon path: Moon's orbit
      tilt (≈ 5°), the Sun's seasonal swing, major/minor lunar standstill
      (marked in the cycle figure) in cycleText
- [x] Review fixes: readout "Äquinoktium" → "Tagundnachtgleiche" (glossary
      term); moon path cycleText no longer calls the Moon's highest point
      "Mittagsstand" (the Moon culminates at any hour)
- [x] Bug (owner report, Polish page): season chips marked the *opposite*
      season (`sameEclLon` was inverted). Failing unit test first, then fix;
      moved to `orbitGeometry.ts`; E2E checks each chip; `:hover` only under
      `@media (hover: hover)` (sticky hover on touch looked like a second
      selection)
- [x] `npm run check`, E2E (incl. visual, baselines regenerated and reviewed)

## Notes / log
- Canvas labels: path labels sit above the top-most *on-screen* point of the
  visible path (the sky's highest point is not the screen's highest point
  once the sphere is tilted). The horizon label picks, among five spots near
  the front edge of the disc, the one farthest from the drawn paths.
- Earth figure geometry (viewBox 420×200, centre 150/105, R 70): latitude
  circle φ is a segment centred R·sin φ along the axis, half-length R·cos φ;
  axis tilted ε towards the light, so the light hits the Tropic of Cancer
  perpendicularly. Colours from the page tokens (equator turquoise like the
  celestial equator in the sphere, tropics brass).
- Review (delegated by the owner) of 0008 + 0022: headers/footers, the em dash,
  360 px layouts and the new definitions checked in de/en/fr/pl screenshots.
- **Leftovers (not fixed here; tracked in task 0024, touch targets in 0009):** in the γ close-up the two angle values
  (e.g. 39,0° and 32,1°) overlap; the Polish close-up title is cut to
  "PRAWDZIWY KS…" at 360 px; at φ = 70° the equator label touches the "O"
  compass letter; sunset chips are < 44 px (task 0009).
