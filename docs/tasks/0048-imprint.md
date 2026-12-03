# 0048 – Imprint (Impressum)

- **Status:** parked (owner, 2026-12-03: skip the imprint for now)
- **Phase:** 0
- **Depends on:** 0017
- **Estimate:** S

## Goal
Decide whether the site needs an imprint under § 5 DDG / § 18 (2) MStV and,
if so, publish one, linked from the footer next to the privacy policy.

## Context
- Split out of task 0017 (2026-12-02), which delivered the privacy policy.
  0017's requirement 2 and its open question "Imprint – on hold" carry over
  here unchanged: the owner prefers no imprint (does not want to publish a
  home address). To clarify: is the site "geschäftsmäßig" under § 5 DDG, and
  are there alternatives (e.g. a paid imprint / c/o address service)?
- Owner data so far: controller name and contact e-mail (in
  `src/content/contact.ts`); no postal address (owner, 2026-12-02: e-mail
  only in the privacy policy).
- Mechanics are in place from 0017: a localized info page like
  `src/pages/privacy/` (template, `privacy` namespace, `LOCALIZED_PAGES`
  entry, footer link in `build/siteChrome.ts`, `noindex`).

## Requirements
1. Owner decides: imprint yes / no (and which address).
2. If yes: `/{lang}/imprint.html` (German binding, like the privacy page),
   full name, address that can receive legal service (no P.O. box),
   spam-protected e-mail (same mechanism as 0017 req. 3a), "Verantwortlich
   für den Inhalt nach § 18 Abs. 2 MStV"; footer link "Impressum".
   **Never invent or guess personal data; no placeholders published.**

## Acceptance criteria
- [x] Owner decision recorded – 2026-12-03: no imprint for now (resume only on the owner's request)
- [ ] If yes: page built, linked from every footer, E2E + axe green, texts and screenshots reviewed

## Notes / log
- 2026-12-02 – Created from 0017 (Workflow 9); parked until the owner decides.
- 2026-12-03 – Owner: "we skip the imprint for now". Stays parked; resume
  only when the owner asks. Nothing on the site refers to an imprint.
