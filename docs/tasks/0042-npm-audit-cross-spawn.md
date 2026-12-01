# 0042 – Fix the critical npm audit finding (cross-spawn) – CI is blocked

- **Status:** done
- **Phase:** Maintenance
- **Depends on:** –
- **Estimate:** S

## Goal
CI is green again: `npm audit --audit-level=high` passes, so lint, tests,
build, E2E and the GitHub Pages deployment run again.

## Context
Found at the end of task 0040 (2026-12-01). A new advisory,
[GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m)
(critical): `cross-spawn` 7.0.0 – 7.0.6, command injection on Windows when
spawning batch files. It reaches us only as a dev dependency
(`eslint@10.16.0` → `cross-spawn@7.0.6`); the site itself does not ship it.
The lockfile did not change: `main` (b4ed45f) has the same finding.

CI's first step after `npm ci` is the audit, so on
`ccr-bbdf1609-fyc87h` @ `03c83cb` (task 0040) **every later step was
skipped**: the 0040 commit is tested only locally (check, build, E2E,
visual all green in the container), not in CI. `npm audit fix --dry-run`
offers a fix; newer versions exist (7.1.x, 8.0.0).

## Requirements
1. Update `cross-spawn` to a fixed version through the lockfile
   (`npm audit fix`, or `npm update cross-spawn`); only if eslint's range
   does not allow a fixed version, add an `overrides` entry with the reason
   written here.
2. Check the new version (changelog, maintainers, `hasInstallScript` in the
   lockfile) as CLAUDE.md "Dependencies" asks; the lockfile diff touches
   only cross-spawn (and what it needs).
3. `npm audit --audit-level=high` clean; `npm run check`, build, E2E green
   locally; **CI green** on the branch head (then 0040 is verified in CI too).
4. If Dependabot opened a PR for the same update, close it in favour of this
   change or merge it instead – not both.

## Out of scope
Other dependency upgrades (Node 26: 0021; TypeScript 7: 0020).

## Acceptance criteria
- [x] Lockfile updated, audit clean
- [x] `npm run check`, build, E2E green locally; CI green on the branch head
- [x] Roadmap updated

## Notes / log
- 2026-12-01: `npm audit fix` moved `cross-spawn` 7.0.6 → 7.1.2 (within
  eslint's `^7.0.6`, so no `overrides`). Lockfile diff: only the
  cross-spawn entry (version, resolved, integrity). Checked: same
  maintainer (satazor), same dependencies (`path-key`, `shebang-command`,
  `which`), no install script (`hasInstallScript` absent; its `prepare`
  only runs in its own repo). 8.0.0 is a major outside eslint's range – not
  needed.
- `npm audit --audit-level=high`: 0 vulnerabilities. `npm run check`
  (971 unit tests), build and E2E (249 passed, 5 skipped = the intended
  mouse/touch project splits) green locally. `@visual` not re-run: no
  runtime or rendering change.
- No Dependabot PR for cross-spawn (open ones: #1 @types/node 26 → task
  0021, #2 TypeScript 7 → task 0020).
