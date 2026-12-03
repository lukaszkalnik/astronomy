import { expect, test } from "@playwright/test";
import { expectFigureLabels, settle, visualSetup } from "./visual";

/**
 * Screenshots of the 3D scene (tasks 0025, 0027–0029). Headless Chromium renders
 * WebGL with SwiftShader (CPU), which is deterministic for a fixed time:
 * reduced motion starts paused, and the link fixes the moment.
 */
test.describe("@visual orrery", () => {
  visualSetup();

  test("scene: space view", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-06-21T12:00:00+02:00"));
    // 23 Sept. 2026: the Earth to the side of the Sun in this view, the Moon waxing gibbous.
    await page.goto("de/?d=2026-09-23T10:00Z");
    await expect(page.locator("#play")).toHaveText("Zeit laufen lassen");
    await expect(page.locator("#sceneFig")).toHaveAttribute("data-ready", "true");
    await settle(page);
    // The figure's labels (task 0050): a few pixels each, so checked by name as well.
    await expectFigureLabels(page, {
      desktop: ["axis", "earth", "earthOrbit", "moon", "moonOrbit", "sun"],
      mobile: ["earth", "earthOrbit", "moon", "sun"],
    });
    await expect(page.locator("#sceneFig")).toHaveScreenshot("scene-space-view.png");
  });

  test("scene: Earth close up", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-06-21T12:00:00+02:00"));
    await page.goto("de/?d=2026-09-23T10:00Z");
    await expect(page.locator("#sceneFig")).toHaveAttribute("data-ready", "true");
    // Reduced motion: the preset jumps there at once.
    await page.getByRole("button", { name: "Erde aus der Nähe" }).click();
    await expect(page.locator("#scaleBadge")).toContainText("×283");
    await page.mouse.move(1, 1);
    await settle(page);
    const labels = ["axis", "earth", "earthOrbit", "moon", "moonOrbit"];
    await expectFigureLabels(page, { desktop: labels, mobile: labels });
    await expect(page.locator("#sceneFig")).toHaveScreenshot("scene-earth-close-up.png");
  });

  // Surface view (task 0029): the camera on the ground, from a link (`fov` across the figure, task 0040).
  const GROUND = "dist=0.00013&az=40&el=10&desc=1";
  for (const [name, query, labels] of [
    // 21 June 2026, 11:00 in Cologne: the Sun 50° high in the south-east.
    [
      "scene-surface-day.png",
      `d=2026-06-21T09:00Z&${GROUND}&laz=118&lalt=28&fov=110&place=cologne`,
      {
        desktop: ["compass.compassSE", "grid.30.135", "skySun"],
        mobile: ["compass.compassE", "compass.compassSE", "grid.30.135", "grid.60.135", "skySun"],
      },
    ],
    // 21 Dec. 2026, 20:30 in Cologne: night, the waxing gibbous Moon 57° high, enlarged ×5.
    [
      "scene-surface-night-moon.png",
      `d=2026-12-21T19:30Z&${GROUND}&laz=135&lalt=52&fov=55&place=cologne&big=1`,
      {
        desktop: ["grid.60.135", "skyMoon"],
        mobile: ["grid.30.135", "grid.60.135", "skyMoon"],
      },
    ],
    // 21 Feb. 2028, 20:00 in Cologne: Venus and Saturn in the west-south-west (task 0037).
    [
      "scene-surface-planets.png",
      `d=2028-02-21T19:00Z&${GROUND}&laz=245&lalt=20&fov=110&place=cologne`,
      {
        desktop: [
          "compass.compassSW",
          "compass.compassW",
          "grid.30.225",
          "planet.saturn",
          "planet.venus",
        ],
        mobile: [
          "compass.compassSW",
          "compass.compassW",
          "grid.30.225",
          "grid.60.225",
          "planet.saturn",
          "planet.venus",
        ],
      },
    ],
    // 25 Dec. 2026, 0:00 in Cologne: the widest view (task 0040) from east through south to
    // west, the full Moon 62° high, enlarged by itself.
    [
      "scene-surface-wide.png",
      `d=2026-12-24T23:00Z&${GROUND}&laz=180&lalt=15&fov=200&place=cologne`,
      {
        desktop: [
          "compass.compassE",
          "compass.compassS",
          "compass.compassSE",
          "compass.compassSW",
          "compass.compassW",
          "grid.30.180",
          "grid.60.180",
          "planet.jupiter",
          "planet.mars",
          "planet.saturn",
          "skyMoon",
        ],
        mobile: [
          "compass.compassE",
          "compass.compassS",
          "compass.compassSE",
          "compass.compassSW",
          "compass.compassW",
          "grid.30.180",
          "planet.jupiter",
          "planet.mars",
          "planet.saturn",
          "skyMoon",
        ],
      },
    ],
    // 26 March 2026, 20:00 in Sydney: the Moon after first quarter in the north, lit from the
    // west – on the left, mirrored compared with the northern hemisphere.
    [
      "scene-surface-south.png",
      `d=2026-03-26T09:00Z&${GROUND}&laz=355&lalt=20&fov=85&place=sydney&big=1`,
      {
        desktop: [
          "compass.compassN",
          "compass.compassNW",
          "grid.30.0",
          "planet.jupiter",
          "skyMoon",
        ],
        mobile: ["compass.compassN", "grid.30.0", "planet.jupiter", "skyMoon"],
      },
    ],
  ] as const) {
    test(`scene: ${name}`, async ({ page }) => {
      await page.clock.setFixedTime(new Date("2026-06-21T12:00:00+02:00"));
      await page.goto(`de/?${query}`);
      await expect(page.locator("#sceneFig")).toHaveAttribute("data-ready", "true");
      await expect(page.locator("#figLabels")).toHaveAttribute("data-mode", "surface");
      await page.mouse.move(1, 1);
      await settle(page);
      await expectFigureLabels(page, labels);
      await expect(page.locator("#sceneFig")).toHaveScreenshot(name);
    });
  }
});
