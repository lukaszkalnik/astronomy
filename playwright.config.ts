import { resolve } from "node:path";
import { defineConfig, devices } from "@playwright/test";

/**
 * E2E smoke tests (task 0007). Runs against the production build served by
 * `vite preview`, with the same base path as the build (BASE_PATH, default "/"),
 * so the deploy build (/astronomy/) is tested exactly as it is published.
 */
const base = process.env["BASE_PATH"] ?? "/";
const port = 4173;
const isCI = Boolean(process.env["CI"]);

/**
 * Optional Chromium binary, for machines with a pre-installed browser that
 * does not match this Playwright version. CI installs the matching browser
 * with `npx playwright install chromium` and leaves this unset.
 */
const executablePath = process.env["PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH"];
/**
 * The same text rendering on every machine (task 0050): Chromium takes hinting
 * and antialiasing from fontconfig, which differs between the GitHub runner
 * (slight hinting) and the cloud container (none) – the edges of HTML / SVG text
 * then differed by up to ~500 pixels per screenshot. `tests/e2e/fonts.conf`
 * includes the machine's settings and fixes these.
 */
const env = { ...process.env, FONTCONFIG_FILE: resolve("tests/e2e/fonts.conf") };
const launchOptions = executablePath ? { executablePath, env } : { env };

/**
 * Screenshot baselines are committed for Linux/Chromium only (task 0019);
 * on other platforms the @visual tests are left out (CI still runs them).
 */
const visualFilter = process.platform === "linux" ? {} : { grepInvert: /@visual/ };

export default defineConfig({
  testDir: "tests/e2e",
  // Visual baselines (task 0019): one folder per project, committed for
  // Linux/Chromium only (see `visualFilter`).
  snapshotPathTemplate: "{testDir}/__screenshots__/{projectName}/{testFilePath}/{arg}{ext}",
  expect: {
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      // Device pixels: the HiDPI rendering is part of what is checked, and
      // Chromium's downscaling to CSS pixels (Pixel 7, DPR 2.625) differed
      // between this container and CI on text edges. Only the full-page shots
      // use "css" to keep the PNGs small.
      scale: "device",
      // Tolerance (tasks 0019, 0050): a pixel counts as different when its
      // colour differs by more than `threshold` (YIQ distance, 0…1), and a
      // shot fails when more than `maxDiffPixels` pixels differ. An absolute
      // count, not a ratio: one small label ("30°") is only ~30 of ~700 000
      // pixels, which the earlier ratio 0.0005 (~350 pixels) let through;
      // the noise between this container and CI is 0 pixels. Lowering
      // `threshold` barely helps (thin text differs strongly in its few
      // pixels). See task 0050 notes before changing.
      maxDiffPixels: 10,
      threshold: 0.2,
    },
  },
  ...visualFilter,
  fullyParallel: true,
  forbidOnly: isCI,
  retries: 0,
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${port}${base}`,
    // Deterministic dates and times (see CLAUDE.md "Testing").
    timezoneId: "Europe/Berlin",
    locale: "de-DE",
    trace: "off",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 }, launchOptions },
    },
    { name: "mobile", use: { ...devices["Pixel 7"], launchOptions } },
  ],
  webServer: {
    // CI tests the dist/ built (and uploaded) by the previous step; locally
    // build first so the tests never run against a stale dist/.
    command: `${isCI ? "" : "npx vite build && "}npx vite preview --port ${port} --strictPort`,
    url: `http://localhost:${port}${base}`,
    reuseExistingServer: !isCI,
    timeout: 60_000,
  },
});
