import { expect, test } from "@playwright/test";
import { settle, visualSetup } from "./visual";

/**
 * Screenshot of the 3D scene (task 0025). Headless Chromium renders WebGL with
 * SwiftShader (CPU), which is deterministic for a fixed time: reduced motion
 * starts paused, and the fake clock fixes the sphere's rotation angle.
 */
test.describe("@visual orrery", () => {
  visualSetup();

  test("scene: test sphere", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-06-21T12:00:00+02:00"));
    await page.goto("de/orrery.html");
    await expect(page.locator("#spin")).toHaveText("Drehung fortsetzen");
    await settle(page);
    await expect(page.locator("#scene")).toHaveScreenshot("scene-test-sphere.png");
  });
});
