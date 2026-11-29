import { expect, test, type Page } from "@playwright/test";
import { expectNoHorizontalScrollAt360, expectNoProblems, trackProblems } from "./helpers";

/**
 * 3D model page (task 0025: scaffold with a test sphere). A WebGL canvas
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

test("loads without errors and draws the 3D scene", async ({ page }) => {
  const problems = trackProblems(page);
  await pauseClock(page);
  await page.goto("de/orrery.html");
  await page.clock.runFor(200);
  await expect(page.locator("h1")).toHaveText("Sonne, Erde, Mond in 3D");
  await expect(page.locator("#scene")).toBeVisible();
  await expect(page.locator("#noWebgl")).toBeHidden();
  // A blank canvas has one colour; the lit sphere with its grid has many.
  await expect.poll(() => colourCount(page)).toBeGreaterThan(20);
  expectNoProblems(problems);
});

test("the sphere turns while playing and stops when paused", async ({ page }) => {
  await pauseClock(page);
  await page.goto("de/orrery.html");
  await page.clock.runFor(200);
  const spin = page.locator("#spin");
  await expect(spin).toHaveText("Drehung anhalten");
  await expect(spin).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#scene")).toHaveAttribute("aria-label", /dreht\.$/);

  const a = await sceneShot(page);
  await page.clock.runFor(1000);
  const b = await sceneShot(page);
  expect(a).not.toBe(b);

  await spin.click();
  await expect(spin).toHaveText("Drehung fortsetzen");
  await expect(spin).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#scene")).toHaveAttribute("aria-label", /angehalten\.$/);
  await page.clock.runFor(100);
  const c = await sceneShot(page);
  await page.clock.runFor(1000);
  const d = await sceneShot(page);
  expect(c).toBe(d);
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("starts paused (no autoplay)", async ({ page }) => {
    await page.goto("de/orrery.html");
    await expect(page.locator("#spin")).toHaveText("Drehung fortsetzen");
    await expect(page.locator("#spin")).toHaveAttribute("aria-pressed", "false");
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
  await expect(page.locator("#spin")).toBeHidden();
  expectNoProblems(problems);
});

test("no horizontal scroll at 360 px", async ({ page }) => {
  await page.goto("pl/orrery.html");
  await expectNoHorizontalScrollAt360(page);
});
