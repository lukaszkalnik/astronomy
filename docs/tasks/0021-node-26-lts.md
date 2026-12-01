# 0021 – Upgrade Node 22 → 26 LTS (with @types/node 26)

- **Status:** todo
- **Phase:** maintenance
- **Depends on:** –
- **Estimate:** S

## Goal
Run development, CI and deploy on the current active Node LTS (26,
"Lithium") and keep `@types/node` on the same major, so the types describe
exactly the runtime we use.

## Context
- Today Node is pinned to 22.x: `.nvmrc` (`22`), `package.json`
  `engines.node` (`>=22 <23`), `@types/node` `^22.20.7`. CI and the
  screenshot workflow read `.nvmrc` (`node-version-file`).
- Node 22 ("Jod") is in maintenance LTS; Node 26 ("Lithium") is the active
  LTS (26.13.1 as of 2026-11-28, from https://nodejs.org/dist/index.json).
- Dependabot PR #1 bumps only `@types/node` 22 → 26. CI is green, but on its
  own it is wrong: the types would allow Node 26-only APIs in config files
  and `scripts/` that fail on the Node 22 runtime. It belongs to this task.
- Node is only used for tooling (Vite, Vitest, Playwright, ESLint, scripts);
  the site itself is static, so users are not affected.

## Requirements
1. `.nvmrc` → `26`; `engines.node` → `>=26 <27`; `@types/node` → `^26.x`
   (take PR #1's version or newer); lockfile regenerated with Node 26.
2. All dev dependencies install and run on Node 26 (`npm ci` without engine
   warnings that matter; check Playwright, Vite, Vitest support).
3. CI, deploy and "Update screenshots" workflows run on Node 26 (via
   `.nvmrc`; no hard-coded version elsewhere).
4. Visual baselines unchanged (Node does not affect rendering, but the e2e
   run proves it).
5. CLAUDE.md tech-stack row "Node" updated.

## Out of scope
- TypeScript 7 (task 0020).
- Other major dependency updates.

## Acceptance criteria
- [ ] `.nvmrc`, `engines`, `@types/node` on 26; `npm ci` clean on Node 26
- [ ] `npm run check`, `npm run build`, `npm run test:e2e` green locally
- [ ] CI and Deploy green on `main`
- [ ] Dependabot PR #1 merged as part of this, or closed and superseded
- [ ] Dependabot keeps `@types/node` on the runtime major (ignore rule for
      `@types/node` semver-major in `.github/dependabot.yml`, with a comment
      to lift it together with `.nvmrc`)
- [ ] Docs updated (CLAUDE.md Node row, Roadmap)

## Open questions
- –

## Notes / log
- 2026-11-28: PR #1 reviewed, not merged on its own (types ahead of runtime).
- 2026-12-01: Dependabot PRs re-checked. PR #1 still CI-green and mergeable,
  but its branch predates the 0042 lockfile fix (cross-spawn) and it must
  still not be merged alone (`engines.node` is `>=22 <23`). Node 26.14.0 is
  the current Lithium release. Node 22 maintenance LTS ends 2027-04-30, so
  this is the **next maintenance task**: ranked after 0043, before Phase 2
  (Roadmap "Next" note). Size S, no user-visible change.
