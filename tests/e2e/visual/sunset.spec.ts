import { expect, test, type Page } from "@playwright/test";
import { visualSetup } from "./visual";

/**
 * Screenshot comparisons of the Sonnenuntergang canvases (task 0019). Canvas
 * shots use `scale: "device"`: the HiDPI backing store is part of the check.
 */
test.describe("@visual sunset", () => {
  visualSetup();
  const device = { scale: "device" } as const;

  /** Paused fake clock: frames only advance with `page.clock.runFor`. */
  async function open(page: Page): Promise<void> {
    await page.clock.install({ time: new Date("2026-06-21T12:00:00+02:00") });
    await page.clock.pauseAt(new Date("2026-06-21T12:00:01+02:00"));
    await page.goto("sunset.html");
    await page.evaluate(() => document.fonts.ready);
    // Reduced motion starts paused; a few fake frames draw the static scene.
    await page.clock.runFor(100);
  }

  test("sky: default frame", async ({ page }) => {
    await open(page);
    await expect(page.locator("#play")).toHaveText("Abspielen");
    await expect(page.locator("#sky")).toHaveScreenshot("sky-default.png", device);
  });

  test("sky: midnight sun at 70°", async ({ page }) => {
    await open(page);
    await page.locator("#lat").fill("70");
    await page.getByRole("button", { name: "Sommersonnenwende" }).click();
    await expect(page.locator("#warn")).toContainText("Mitternachtssonne");
    await page.clock.runFor(100);
    await expect(page.locator("#sky")).toHaveScreenshot("sky-midnight-sun.png", device);
  });

  const SEASONS = [
    ["Frühlingspunkt", "spring"],
    ["Sommersonnenwende", "summer"],
    ["Herbstpunkt", "autumn"],
    ["Wintersonnenwende", "winter"],
  ] as const;

  for (const [label, name] of SEASONS) {
    test(`orbit: ${name}`, async ({ page }) => {
      await open(page);
      await page.getByRole("button", { name: label }).click();
      await page.clock.runFor(100);
      await expect(page.locator("#orbit")).toHaveScreenshot(`orbit-${name}.png`, device);
    });
  }

  test("horizon: start and after 4 s of animation", async ({ page }) => {
    await open(page);
    const horizon = page.locator("#horizon");
    await expect(horizon).toHaveScreenshot("horizon-start.png", device);

    await page.locator("#play").click();
    await page.clock.runFor(4000);
    await page.locator("#play").click();
    await expect(page.locator("#play")).toHaveText("Abspielen");
    await page.clock.runFor(100);
    await expect(horizon).toHaveScreenshot("horizon-4s.png", device);
  });

  test("full page", async ({ page }, testInfo) => {
    if (testInfo.project.name === "mobile") await page.setViewportSize({ width: 360, height: 800 });
    await open(page);
    await expect(page).toHaveScreenshot("page.png", { fullPage: true });
  });
});
