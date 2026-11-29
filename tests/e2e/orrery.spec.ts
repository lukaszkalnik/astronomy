import { expect, test, type Page } from "@playwright/test";
import { expectNoHorizontalScrollAt360, expectNoProblems, trackProblems } from "./helpers";

/**
 * 3D model page (tasks 0025, 0027: space view and time controls; 0028: camera). A WebGL canvas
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

/** The camera part of the address bar (written by a throttled timer: run it first). */
async function cameraParams(page: Page): Promise<{ dist: number; az: number; el: number }> {
  await page.clock.runFor(500);
  const p = new URL(page.url()).searchParams;
  return { dist: Number(p.get("dist")), az: Number(p.get("az")), el: Number(p.get("el")) };
}

/** A one-finger drag on the page via the DevTools protocol (Playwright has no touch drag). */
async function touchDrag(
  page: Page,
  from: { x: number; y: number },
  to: { x: number; y: number },
): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [from] });
  for (let i = 1; i <= 8; i++) {
    const x = from.x + ((to.x - from.x) * i) / 8;
    const y = from.y + ((to.y - from.y) * i) / 8;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] });
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
}

async function sceneCentre(page: Page): Promise<{ x: number; y: number }> {
  const box = await page.locator("#scene").boundingBox();
  if (!box) throw new Error("#scene is not visible");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test.describe("camera", () => {
  // Reduced motion: time stands still and presets jump, so each step shows one fixed picture.
  test.use({ reducedMotion: "reduce" });
  const LINK = "de/orrery.html?d=2026-09-23T10:00Z";

  test("drag turns the view and the wheel zooms; the link keeps the view", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "mouse: desktop project (touch: see below)");
    const problems = trackProblems(page);
    await pauseClock(page);
    await page.goto(LINK);
    await ready(page);
    const badge = page.locator("#scaleBadge");
    await expect(badge).toContainText("Erde und Mond ×1.500");
    // Opening the page adds no camera to the link.
    expect(new URL(page.url()).searchParams.get("dist")).toBeNull();

    const before = await sceneShot(page);
    const c = await sceneCentre(page);
    await page.mouse.move(c.x, c.y);
    await page.mouse.down();
    await page.mouse.move(c.x + 200, c.y + 80, { steps: 8 });
    await page.mouse.up();
    await page.clock.runFor(200);
    expect(await sceneShot(page)).not.toBe(before);
    const turned = await cameraParams(page);
    expect(turned.dist).toBeCloseTo(2.6, 3);
    expect(turned.az).not.toBe(-100);
    expect(turned.el).not.toBe(25);

    // Wheel towards the scene: closer, so the bodies are less enlarged.
    await page.mouse.wheel(0, -600);
    await page.clock.runFor(200);
    await expect(badge).not.toContainText("×1.500");
    const zoomed = await cameraParams(page);
    expect(zoomed.dist).toBeLessThan(turned.dist);
    expect(zoomed.az).toBeCloseTo(turned.az, 0);

    // The link opens the same view (to 0.1°), not the default one.
    await page.goto(page.url());
    await ready(page);
    expect(await sceneShot(page)).not.toBe(before);
    expect(await cameraParams(page)).toEqual(zoomed);
    await expect(badge).not.toContainText("×1.500");
    expectNoProblems(problems);
  });

  test("keyboard on the focused figure turns, tilts and zooms", async ({ page }) => {
    await pauseClock(page);
    await page.goto(LINK);
    await ready(page);
    const scene = page.locator("#scene");
    await scene.focus();
    await expect(scene).toBeFocused();
    const scrolled = await page.evaluate(() => window.scrollY);
    const before = await sceneShot(page);
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowUp");
    expect(await sceneShot(page)).not.toBe(before);
    // Not on a phone: there the whole-system view starts farther out.
    const start = (await cameraParams(page)).dist;
    expect(await cameraParams(page)).toEqual({ dist: start, az: -95, el: 30 });
    await page.keyboard.press("+");
    expect((await cameraParams(page)).dist).toBeCloseTo(start / 1.5, 5);
    await page.keyboard.press("-");
    await page.keyboard.press("-");
    expect((await cameraParams(page)).dist).toBeCloseTo(start * 1.5, 4);
    // Arrow keys do not scroll the page while the figure has the focus.
    expect(await page.evaluate(() => window.scrollY)).toBe(scrolled);
  });

  test("presets show the Earth close up and the whole system", async ({ page }) => {
    await pauseClock(page);
    await page.goto(LINK);
    await ready(page);
    const scene = page.locator("#scene");
    const badge = page.locator("#scaleBadge");
    await expect(scene).toHaveAttribute(
      "aria-label",
      /schräg von oben gesehen: die Sonne in der Mitte/,
    );
    const system = await sceneShot(page);

    await page.getByRole("button", { name: "Erde aus der Nähe" }).click();
    await expect(scene).toHaveAttribute("aria-label", /die Erde mit geneigter Achse aus der Nähe/);
    await expect(badge).toContainText("Erde und Mond ×283");
    expect((await cameraParams(page)).dist).toBe(0.3);
    expect(await sceneShot(page)).not.toBe(system);

    await page.getByRole("button", { name: "Ganzes System" }).click();
    await expect(scene).toHaveAttribute("aria-label", /die Sonne in der Mitte/);
    await expect(badge).toContainText("Erde und Mond ×1.500");
    // Back to the start view: from 25° above, at least 2.6 AU out (farther on narrow screens).
    const back = await cameraParams(page);
    expect(back).toMatchObject({ az: -100, el: 25 });
    expect(back.dist).toBeGreaterThanOrEqual(2.6);
  });

  test("touch: one finger turns the view", async ({ page, isMobile }) => {
    test.skip(!isMobile, "touch: mobile project (Pixel 7)");
    await pauseClock(page);
    await page.goto(LINK);
    await ready(page);
    await page.locator("#scene").scrollIntoViewIfNeeded();
    const before = await sceneShot(page);
    const c = await sceneCentre(page);
    await touchDrag(page, c, { x: c.x + 120, y: c.y + 40 });
    await page.clock.runFor(200);
    expect(await sceneShot(page)).not.toBe(before);
    const p = await cameraParams(page);
    expect(p.az).not.toBe(-100);
  });
});

test.describe("camera, animated", () => {
  test("a preset flies there smoothly", async ({ page }) => {
    await pauseClock(page);
    await page.goto("de/orrery.html?d=2026-09-23T10:00Z");
    await page.clock.runFor(200);
    await ready(page);
    await page.locator("#play").click();
    const scene = page.locator("#scene");
    await page.getByRole("button", { name: "Erde aus der Nähe" }).click();
    await page.clock.runFor(400);
    // On the way: neither the start nor the end.
    await expect(page.locator("#scaleBadge")).not.toContainText("×1.500");
    await expect(page.locator("#scaleBadge")).not.toContainText("×283");
    await page.clock.runFor(1500);
    await expect(scene).toHaveAttribute("aria-label", /die Erde mit geneigter Achse aus der Nähe/);
    await expect(page.locator("#scaleBadge")).toContainText("Erde und Mond ×283");
  });
});

test.describe("phone at 360 px", () => {
  test.use({ viewport: { width: 360, height: 780 } });

  test("the page still scrolls: the figure leaves room to swipe outside it", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "touch: mobile project");
    await page.goto("pl/orrery.html");
    await ready(page);
    const box = await page.locator("#scene").boundingBox();
    if (!box) throw new Error("#scene is not visible");
    expect(box.height).toBeLessThanOrEqual(780 * 0.75 + 1);
    // A swipe on the figure turns the view and does not scroll the page …
    const c = { x: 180, y: box.y + box.height / 2 };
    await touchDrag(page, c, { x: c.x, y: c.y - 200 });
    await expect.poll(() => new URL(page.url()).searchParams.get("el")).not.toBeNull();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    // … a swipe on the text above it scrolls the page.
    await touchDrag(page, { x: 180, y: box.y - 30 }, { x: 180, y: box.y - 230 });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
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
