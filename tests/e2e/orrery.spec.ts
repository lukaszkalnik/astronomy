import { expect, test, type Page } from "@playwright/test";
import { expectNoHorizontalScrollAt360, expectNoProblems, trackProblems } from "./helpers";

/**
 * 3D model page (tasks 0025, 0027: space view and time controls). A WebGL canvas
 * reads back blank through toDataURL (no preserved drawing buffer), so these
 * checks look at screenshots of the canvas instead.
 */

/** Fake clock paused before load: frames only advance with `page.clock.runFor`. */
async function pauseClock(page: Page): Promise<void> {
  await page.clock.install({ time: new Date("2026-06-21T12:00:00+02:00") });
  await page.clock.pauseAt(new Date("2026-06-21T12:00:01+02:00"));
}

/**
 * PNG (base64) of the canvas, via the DevTools protocol: it returns a string,
 * so the spec needs no Node Buffer type (the projects are Chromium only).
 */
async function sceneShot(page: Page): Promise<string> {
  const box = await page.locator("#scene").boundingBox();
  if (!box) throw new Error("#scene is not visible");
  const cdp = await page.context().newCDPSession(page);
  const { data } = await cdp.send("Page.captureScreenshot", {
    format: "png",
    clip: { ...box, scale: 1 },
  });
  await cdp.detach();
  return data;
}

/** Number of distinct colours (rounded to 4 bits per channel) in a screenshot of the canvas. */
async function colourCount(page: Page): Promise<number> {
  const png = await sceneShot(page);
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d");
    if (!ctx) throw new Error("no 2d context");
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    const colours = new Set<number>();
    for (let i = 0; i < data.length; i += 4) {
      colours.add(
        ((data[i] ?? 0) >> 4) * 256 + ((data[i + 1] ?? 0) >> 4) * 16 + ((data[i + 2] ?? 0) >> 4),
      );
    }
    return colours.size;
  }, png);
}

/** Wait until the Earth's map has loaded and the scene is drawn with it. */
async function ready(page: Page): Promise<void> {
  await expect(page.locator("#sceneFig")).toHaveAttribute("data-ready", "true");
}

test("loads without errors and draws the space view", async ({ page }) => {
  const problems = trackProblems(page);
  await pauseClock(page);
  await page.goto("de/orrery.html");
  await page.clock.runFor(200);
  await ready(page);
  await expect(page.locator("h1")).toHaveText("Sonne, Erde, Mond in 3D");
  await expect(page.locator("#scene")).toBeVisible();
  await expect(page.locator("#noWebgl")).toBeHidden();
  await expect(page.locator("#scaleBadge")).toHaveText(
    "Nicht maßstabsgetreu – vergrößert: Sonne ×25, Erde und Mond ×1.500, Abstand Erde–Mond ×90",
  );
  // Sun, glow, textured Earth, Moon and orbits: many colours.
  await expect.poll(() => colourCount(page)).toBeGreaterThan(40);
  expectNoProblems(problems);
});

test("time runs one day per second and stops when paused", async ({ page }) => {
  await pauseClock(page);
  await page.goto("de/orrery.html");
  await page.clock.runFor(200);
  await ready(page);
  const play = page.locator("#play");
  const when = page.locator("#whenTxt");
  await expect(play).toHaveText("Zeit anhalten");
  await expect(page.locator("#speed")).toHaveValue("day");
  await expect(page.locator("#scene")).toHaveAttribute("aria-label", /Die Zeit läuft\.$/);
  await expect(when).toContainText("21. Juni 2026");

  const a = await sceneShot(page);
  await page.clock.runFor(1000);
  await expect(when).toContainText("22. Juni 2026");
  // Five more days: the Moon moves on by about 65° – a clearly different picture.
  await page.clock.runFor(5000);
  await expect.poll(() => sceneShot(page)).not.toBe(a);

  await play.click();
  await expect(play).toHaveText("Zeit laufen lassen");
  await expect(page.locator("#scene")).toHaveAttribute("aria-label", /angehalten\.$/);
  const shown = await when.textContent();
  await page.clock.runFor(100);
  const c = await sceneShot(page);
  await page.clock.runFor(1000);
  expect(await sceneShot(page)).toBe(c);
  await expect(when).toHaveText(shown ?? "");
  // Pausing keeps the moment in the link.
  await expect.poll(() => new URL(page.url()).searchParams.get("d")).toMatch(/^2026-06-2\dT/);
});

test.describe("paused at a linked moment", () => {
  // Reduced motion: time starts paused, so the shown moment is exactly the link's.
  test.use({ reducedMotion: "reduce" });

  test("speed, date, time and 'now' change the scene", async ({ page }) => {
    await pauseClock(page);
    await page.goto("de/orrery.html?d=2026-03-03T12:00Z");
    await ready(page);
    const when = page.locator("#whenTxt");
    const phase = page.locator("#phaseTxt");
    await expect(when).toHaveText("Dienstag, 3. März 2026, 13:00");
    // 3 March 2026: full moon (USNO: 3 March 2026, 11:38 UTC, a total lunar eclipse).
    await expect(phase).toHaveText("Vollmond");

    // Date and time inputs (device time, Europe/Berlin in the tests).
    const before = await sceneShot(page);
    await page.locator("#date").fill("2026-03-19");
    await page.locator("#time").fill("02:23");
    await expect(when).toHaveText("Donnerstag, 19. März 2026, 02:23");
    // 19 March 2026, 01:23 UTC: new moon (USNO).
    await expect(phase).toHaveText("Neumond");
    expect(await sceneShot(page)).not.toBe(before);
    // The address bar is written by a throttled timer (paused clock: run it).
    await page.clock.runFor(500);
    await expect.poll(() => new URL(page.url()).searchParams.get("d")).toBe("2026-03-19T01:23Z");

    // A week per second.
    await page.locator("#speed").selectOption("week");
    await page.locator("#play").click();
    await page.clock.runFor(1000);
    await page.locator("#play").click();
    // About a week later (the first frame after resuming is a zero step).
    await expect(when).toContainText(/2[56]\. März 2026/);

    // "Now" goes back to the (fake) clock's time.
    await page.locator("#now").click();
    await expect(when).toContainText("21. Juni 2026");
  });

  test("new and full moon: the Moon between the Earth and the Sun / behind the Earth", async ({
    page,
  }) => {
    // The scene differs between the two phases (the geometry itself is unit-tested in scene.test.ts).
    await pauseClock(page);
    await page.goto("de/orrery.html?d=2026-03-19T01:23Z");
    await ready(page);
    await expect(page.locator("#phaseTxt")).toHaveText("Neumond");
    const newMoon = await sceneShot(page);
    await page.goto("de/orrery.html?d=2026-03-03T11:38Z");
    await ready(page);
    await expect(page.locator("#phaseTxt")).toHaveText("Vollmond");
    expect(await sceneShot(page)).not.toBe(newMoon);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("starts paused (no autoplay) and adds nothing to the address bar", async ({ page }) => {
    await page.goto("de/orrery.html");
    await expect(page.locator("#play")).toHaveText("Zeit laufen lassen");
    await ready(page);
    expect(new URL(page.url()).search).toBe("");
  });
});

test("without WebGL the page explains why instead of showing an empty figure", async ({ page }) => {
  const problems = trackProblems(page);
  await page.addInitScript(() => {
    // eslint-disable-next-line @typescript-eslint/unbound-method -- called with .call(this) below
    const original = HTMLCanvasElement.prototype.getContext;
    // Simulate a browser with WebGL switched off: no webgl / webgl2 context.
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...rest: unknown[]
    ) {
      if (type.startsWith("webgl") || type === "experimental-webgl") return null;
      return (original as (t: string, ...r: unknown[]) => RenderingContext | null).call(
        this,
        type,
        ...rest,
      );
    } as typeof original;
  });
  await page.goto("de/orrery.html");
  await expect(page.locator("#noWebgl")).toBeVisible();
  await expect(page.locator("#noWebgl")).toContainText("WebGL");
  await expect(page.locator("#scene")).toBeHidden();
  await expect(page.locator("#timeControls")).toBeHidden();
  expectNoProblems(problems);
});

test("no horizontal scroll at 360 px", async ({ page }) => {
  await page.goto("pl/orrery.html");
  await expectNoHorizontalScrollAt360(page);
});
