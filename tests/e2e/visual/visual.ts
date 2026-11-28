import { test, type Page } from "@playwright/test";

/**
 * Shared setup for the @visual specs (task 0019). Baselines exist for
 * Linux/Chromium only; playwright.config.ts leaves @visual out elsewhere.
 */
export function visualSetup(): void {
  test.use({ reducedMotion: "reduce" });
}

/** Wait until the self-hosted fonts are loaded and two frames are drawn. */
export async function settle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}
