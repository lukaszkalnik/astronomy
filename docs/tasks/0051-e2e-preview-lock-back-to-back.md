# 0051 – Back-to-back local E2E runs fail on Vite's preview lock

- **Status:** todo
- **Phase:** 1 (quality)
- **Depends on:** 0007
- **Estimate:** S

## Goal
Running `npm run test:e2e` / `npm run test:visual` twice in a row locally
always runs the tests instead of failing before the first test.

## Context
Found in task 0050 (2026-12-03): of seven `npm run test:visual` runs started
right after one another in the cloud container, two stopped before any test
with

```
[WebServer] Error: Found another Vite preview process for this project at
http://localhost:4173/ (PID …). Pass --bypass-lock to bypass this check.
Error: Process from config.webServer was not able to start. Exit code: 1
```

The previous run's `vite preview` (started by Playwright's `webServer`) was
still shutting down; Vite's command lock (`vite:command-lock`) then refuses a
second preview, and `reuseExistingServer` does not help because the old
server is no longer answering. Waiting ~2 s between runs avoids it. CI runs
Playwright once per job and is not affected.

## Requirements
1. Back-to-back local runs (e.g. `for i in 1 2 3; do npm run test:visual; done`)
   all run the tests.
2. Options: `--bypass-lock` on the `vite preview` command in
   `playwright.config.ts` (check it is safe: the port is still `--strictPort`),
   or let Playwright wait for the old process to exit.

## Out of scope
- CI changes.

## Acceptance criteria
- [ ] Five back-to-back local runs all start
- [ ] `npm run check` green
- [ ] Docs updated (CLAUDE.md "Commands" if the command changes)

## Notes / log
- Created in task 0050.
