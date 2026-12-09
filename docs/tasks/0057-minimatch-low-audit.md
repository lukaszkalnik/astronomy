# 0057 – Low `npm audit` finding: minimatch cache-key bypass

- **Status:** done
- **Phase:** maintenance
- **Depends on:** –
- **Estimate:** S

## Goal
Clear the one remaining `npm audit` finding, so the audit report is empty
again and a real new finding stands out.

## Context
- Found in task 0021 (2026-12-05) on Node 26 / npm 11.21.3, and already
  present on `main` before that change: `npm audit` reports
  **1 low** – `minimatch` 11.0.6 – 11.0.9, "Proto Key Bypasses Cache-Key
  Weighting in minimatch's Shared Matcher Cache"
  (GHSA-3924-r96c-gp9w), "fix available via `npm audit fix`".
- Installed: `minimatch@11.0.9`, only as a dev dependency of `eslint` /
  `@eslint/config-array` and `@typescript-eslint/typescript-estree`
  (lint tooling, never shipped to the site).
- Not a blocker: CI runs `npm audit --audit-level=high`, which stays green.

## Requirements
1. `minimatch` in the lockfile at a fixed version (via `npm audit fix` or the
   next Dependabot minor/patch group PR), lockfile only, no `overrides`
   unless no in-range fix exists.
2. `npm audit` reports 0 vulnerabilities.

## Out of scope
- Other dependency updates.

## Acceptance criteria
- [x] `npm audit` clean
- [x] `npm run check`, `npm run build` green
- [x] Roadmap updated

## Open questions
- –

## Notes / log
- 2026-12-05: created from task 0021 (Workflow 9). Priority: low (dev-only,
  below CI's audit level) – first row of Maintenance, before 0020.
- 2026-12-09: `npm audit fix` raised `minimatch` 11.0.9 → 11.0.12 within the
  range `eslint` / `typescript-eslint` already ask for – a three-line
  lockfile change, no `overrides`, no new packages (its dependency
  `@isaacs/nonrecursive-glob-match` was already in the tree), no install
  scripts. `npm ci` from the new lockfile, `npm audit` (0 vulnerabilities),
  `npm run check` (988 tests), `format:check` and `npm run build` green. No
  visible change, so no E2E / screenshot review needed. Nothing new found.
