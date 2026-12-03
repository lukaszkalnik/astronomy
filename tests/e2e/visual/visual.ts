import { expect, test, type Page } from "@playwright/test";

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

/** Expected value per Playwright project (the desktop and the phone layout differ). */
export interface PerProject<T> {
  desktop: T;
  mobile: T;
}

/**
 * The orrery's labels over its figure (`data-label` keys of those shown, sorted)
 * are exactly `expected` for this project (task 0050). Checked next to the
 * screenshot: a label that appears or disappears is only a few dozen pixels,
 * this fails with a readable message.
 */
export async function expectFigureLabels(
  page: Page,
  expected: PerProject<readonly string[]>,
): Promise<void> {
  const project = test.info().project.name as keyof PerProject<readonly string[]>;
  const keys = await page
    .locator("#figLabels .fig-label:not(.off)")
    .evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset["label"] ?? ""));
  expect(keys.sort()).toEqual([...expected[project]].sort());
}
