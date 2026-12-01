# 0020 – Upgrade to TypeScript 7

- **Status:** parked (blocked upstream: typescript-eslint has no TS 7 support yet)
- **Phase:** maintenance
- **Depends on:** –
- **Estimate:** M

## Goal
Move from TypeScript 6.0 to 7.x (the native Go port, much faster `tsc`)
without losing the type-checked ESLint rules.

## Context
- Dependabot PR #2 (`typescript` 6.0.3 → 7.0.2) fails CI at `npm ci` with an
  `ERESOLVE` peer conflict: `typescript-eslint@8.74.0` (latest as of
  2026-11-28) declares `typescript: ">=4.8.4 <6.1.0"`.
- This is more than a version range: the `typescript@7` package no longer
  ships the classic JS compiler API (its `exports` are `lib/version.cjs` plus
  `./unstable/*` entry points). typescript-eslint's type-aware rules
  (`recommendedTypeChecked`, see `eslint.config.js`) are built on that API, so
  forcing the install (`--legacy-peer-deps`) would break `npm run lint`.
- Release notes: https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/
- Also check every other tool that imports `typescript` as a library
  (Vite/esbuild only strip types and do not need it; Vitest and Playwright
  likewise; verify with `npm ls typescript`).

## Requirements
1. `typescript` on 7.x in `package.json` and the lockfile; `npm ci` succeeds
   without `--force` / `--legacy-peer-deps`.
2. `npm run lint` keeps the type-checked rule set (no downgrade to
   untyped rules to make the upgrade pass).
3. `npm run typecheck` uses TS 7 and passes with the existing
   `tsconfig.json` options (`strict`, `noUncheckedIndexedAccess`,
   `exactOptionalPropertyTypes`); fix any new errors or removed options.
4. Full CI green (including e2e and `@visual`; the build output should not
   change).

## Out of scope
- Rewriting the lint setup to a different linter.
- Adopting new TS 7 language features.

## Acceptance criteria
- [ ] typescript-eslint release with TS 7 support available (watch
      https://github.com/typescript-eslint/typescript-eslint/releases)
- [ ] typescript 7.x + compatible typescript-eslint installed via `npm ci`
- [ ] `npm run check` and `npm run build` green; CI green
- [ ] Dependabot PR #2 merged or closed in favour of this change
- [ ] Docs updated (CLAUDE.md tech stack if anything changes, Roadmap)

## Open questions
- Until then: tell Dependabot to ignore `typescript` majors
  (`ignore: [{dependency-name: typescript, update-types: ["version-update:semver-major"]}]`
  in `.github/dependabot.yml`) or keep PR #2 open as a reminder?

## Notes / log
- 2026-11-28: PR #2 reviewed, not merged (peer conflict above, reproduced
  locally).
- 2026-12-01: re-checked. Still blocked: `typescript-eslint` latest 8.74.0
  and canary 8.74.1-alpha.7 both declare `typescript: ">=4.8.4 <6.1.0"`.
  PR #2's red CI (`npm ci` ERESOLVE, run 46503557665) is this known
  conflict, not a regression; `main` CI is unaffected. Priority: stays
  parked, last in Maintenance; re-check whenever the grouped minor/patch
  Dependabot PR bumps typescript-eslint. Recommendation for the open
  question: keep PR #2 open as the reminder (it costs nothing and its red
  CI is tracked here); add the ignore rule only if Dependabot starts
  opening further TS 7.x PRs.
