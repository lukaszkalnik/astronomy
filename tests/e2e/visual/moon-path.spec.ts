import { expect, test, type Page } from "@playwright/test";
import { settle, visualSetup } from "./visual";

/** Screenshot comparisons of the Mondbahn figures (task 0019). */
test.describe("@visual moon path", () => {
  visualSetup();

  async function open(page: Page, isoTime: string, place = "Köln"): Promise<void> {
    await page.clock.setFixedTime(new Date(isoTime));
    await page.goto("de/moon-path.html");
    if (place !== "Köln") await page.locator("#place").selectOption({ label: place });
    await settle(page);
  }

  test("sky, year and cycle figures (Köln)", async ({ page }) => {
    await open(page, "2026-03-15T21:00:00+01:00");
    await expect(page.locator("#sky")).toHaveScreenshot("sky-koeln.png");
    await expect(page.locator("#year")).toHaveScreenshot("year-koeln.png");
    await expect(page.locator("#cyc")).toHaveScreenshot("cycle.png");
  });

  test("sky in the southern hemisphere (Sydney)", async ({ page }) => {
    await open(page, "2026-03-15T21:00:00+01:00", "Sydney");
    await expect(page.locator("#sky")).toHaveScreenshot("sky-sydney.png");
  });

  // Times chosen so the phase name below is reached (Berlin time).
  const PHASES = [
    { name: "new", time: "2026-03-19T12:00:00+01:00", text: /^Neumond/ },
    { name: "waxing-half", time: "2026-03-25T20:00:00+01:00", text: /^Zunehmender Halbmond/ },
    { name: "full", time: "2026-04-02T12:00:00+02:00", text: /^Vollmond/ },
    { name: "waning-crescent", time: "2026-04-13T12:00:00+02:00", text: /^Abnehmende Sichel/ },
  ] as const;

  for (const ph of PHASES) {
    test(`phase icon: ${ph.name}`, async ({ page }) => {
      await open(page, ph.time);
      await expect(page.locator("#phaseTxt")).toHaveText(ph.text);
      await expect(page.locator("#phase")).toHaveScreenshot(`phase-${ph.name}.png`);
    });
  }

  test("phase icon is mirrored in the south (Sydney, waxing half)", async ({ page }) => {
    await open(page, "2026-03-25T20:00:00+01:00", "Sydney");
    await expect(page.locator("#phaseTxt")).toHaveText(/^Zunehmender Halbmond/);
    await expect(page.locator("#phase")).toHaveScreenshot("phase-waxing-half-south.png");
  });

  test("full page", async ({ page }, testInfo) => {
    if (testInfo.project.name === "mobile") await page.setViewportSize({ width: 360, height: 800 });
    await open(page, "2026-03-15T21:00:00+01:00");
    await expect(page).toHaveScreenshot("page.png", { fullPage: true, scale: "css" });
  });
});
