import { expect, test } from "@playwright/test";
import { settle, visualSetup } from "./visual";

/**
 * Screenshots of the 3D scene (tasks 0025, 0027, 0028). Headless Chromium renders
 * WebGL with SwiftShader (CPU), which is deterministic for a fixed time:
 * reduced motion starts paused, and the link fixes the moment.
 */
test.describe("@visual orrery", () => {
  visualSetup();

  test("scene: space view", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-06-21T12:00:00+02:00"));
    // 23 Sept. 2026: the Earth to the side of the Sun in this view, the Moon waxing gibbous.
    await page.goto("de/orrery.html?d=2026-09-23T10:00Z");
    await expect(page.locator("#play")).toHaveText("Zeit laufen lassen");
    await expect(page.locator("#sceneFig")).toHaveAttribute("data-ready", "true");
    await settle(page);
    await expect(page.locator("#sceneFig")).toHaveScreenshot("scene-space-view.png");
  });

  test("scene: Earth close up", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-06-21T12:00:00+02:00"));
    await page.goto("de/orrery.html?d=2026-09-23T10:00Z");
    await expect(page.locator("#sceneFig")).toHaveAttribute("data-ready", "true");
    // Reduced motion: the preset jumps there at once.
    await page.getByRole("button", { name: "Erde aus der Nähe" }).click();
    await expect(page.locator("#scaleBadge")).toContainText("×283");
    await page.mouse.move(1, 1);
    await settle(page);
    await expect(page.locator("#sceneFig")).toHaveScreenshot("scene-earth-close-up.png");
  });
});
