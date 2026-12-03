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
  await page.locator("#scene").scrollIntoViewIfNeeded();
  const box = await page.locator("#scene").boundingBox();
  if (!box) throw new Error("#scene is not visible");
  // The clip is in page coordinates; the box in the viewport's.
  const scroll = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
  const cdp = await page.context().newCDPSession(page);
  const { data } = await cdp.send("Page.captureScreenshot", {
    format: "png",
    clip: { ...box, x: box.x + scroll.x, y: box.y + scroll.y, scale: 1 },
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
  await page.goto("de/");
  await page.clock.runFor(200);
  await ready(page);
  await expect(page.locator("h1")).toHaveText("Sonne, Erde, Mond in 3D");
  await expect(page.locator("#scene")).toBeVisible();
  await expect(page.locator("#noWebgl")).toBeHidden();
  await expect(page.locator("#scaleBadge")).toHaveText(
    "Nicht maßstabsgetreu – vergrößert gegenüber dem Abstand Sonne–Erde: Sonne ×25, Erde und Mond ×1.500, Abstand Erde–Mond ×90",
  );
  // Sun, glow, textured Earth, Moon and orbits: many colours.
  await expect.poll(() => colourCount(page)).toBeGreaterThan(40);
  expectNoProblems(problems);
});

test("time runs one day per second and stops when paused", async ({ page }) => {
  await pauseClock(page);
  await page.goto("de/");
  await page.clock.runFor(200);
  await ready(page);
  const play = page.locator("#play");
  const when = page.locator("#whenTxt");
  await expect(play).toHaveText("Zeit anhalten");
  await expect(page.locator("#speed")).toHaveValue("day");
  await expect(page.locator("#scene")).toHaveAttribute("aria-label", /Die Zeit läuft\.$/);
  await expect(when).toContainText("21. Juni 2026");

  const a = await sceneShot(page);
  // One second is one day. Under load fewer frames come, and each frame's step is capped
  // (state.ts MAX_FRAME_MS), so the clock moves on in small steps until the date turns.
  await expect
    .poll(async () => {
      await page.clock.runFor(250);
      return when.textContent();
    })
    .toContain("22. Juni 2026");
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
    await page.goto("de/?d=2026-03-03T12:00Z");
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
    await page.goto("de/?d=2026-03-19T01:23Z");
    await ready(page);
    await expect(page.locator("#phaseTxt")).toHaveText("Neumond");
    const newMoon = await sceneShot(page);
    await page.goto("de/?d=2026-03-03T11:38Z");
    await ready(page);
    await expect(page.locator("#phaseTxt")).toHaveText("Vollmond");
    expect(await sceneShot(page)).not.toBe(newMoon);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("starts paused (no autoplay) and adds nothing to the address bar", async ({ page }) => {
    await page.goto("de/");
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
  const LINK = "de/?d=2026-09-23T10:00Z";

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
    // (At most 6 AU, the farthest the camera goes.)
    expect((await cameraParams(page)).dist).toBeCloseTo(Math.min(start * 1.5, 6), 4);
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

/** The descent / surface part of the address bar (task 0029; throttled: run the timer first). */
async function surfaceParams(page: Page): Promise<Record<string, string | null>> {
  await page.clock.runFor(500);
  const p = new URL(page.url()).searchParams;
  return Object.fromEntries(
    ["desc", "laz", "lalt", "fov", "place", "big"].map((k) => [k, p.get(k)]),
  );
}

/** A two-finger pinch via the DevTools protocol: the fingers move apart by `spreadPx`. */
async function pinch(page: Page, c: { x: number; y: number }, spreadPx: number): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  const points = (d: number): { x: number; y: number; id: number }[] => [
    { x: c.x - d, y: c.y, id: 1 },
    { x: c.x + d, y: c.y, id: 2 },
  ];
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: points(40) });
  for (let i = 1; i <= 8; i++) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: points(40 + (spreadPx / 2) * (i / 8)),
    });
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
}

test.describe("surface view (task 0029)", () => {
  test.use({ reducedMotion: "reduce" });
  // 21 Dec. 2026, 20:30 in Cologne: night, the Moon 57° high in the south-east.
  const CLOSE = "de/?d=2026-12-21T19:30Z&dist=0.00013&az=40&el=10&place=cologne";

  test("the wheel zooms on down to the ground and back out again", async ({ page, isMobile }) => {
    test.skip(isMobile, "wheel: desktop project");
    const problems = trackProblems(page);
    await pauseClock(page);
    await page.goto(CLOSE);
    await ready(page);
    const scene = page.locator("#scene");
    await expect(scene).toHaveAttribute("aria-label", /die Erde mit geneigter Achse aus der Nähe/);
    await expect(page.locator("#figLabels")).toHaveAttribute("data-mode", "space");
    const c = await sceneCentre(page);
    await page.mouse.move(c.x, c.y);
    // Four steps of about 0.6 e-folds each: the descent takes 2, the rest narrows the view.
    let prev = await sceneShot(page);
    for (let i = 0; i < 4; i++) {
      await page.mouse.wheel(0, -400);
      await page.clock.runFor(100);
      if (i === 0) await expect(scene).toHaveAttribute("aria-label", /auf dem Weg hinunter/);
      const shot = await sceneShot(page);
      expect(shot).not.toBe(prev);
      prev = shot;
    }
    await expect(scene).toHaveAttribute("aria-label", /vom Boden in Köln gesehen, Blick nach/);
    await expect(page.locator("#figLabels")).toHaveAttribute("data-mode", "surface");
    // A wide view: Sun and Moon enlarged (task 0040) …
    await expect(page.locator("#scaleBadge")).toHaveText(/Sonne und Mond ×\d+ vergrößert/);
    const landed = await surfaceParams(page);
    expect(landed).toMatchObject({ desc: "1", place: "cologne" });
    expect(Number(landed["fov"])).toBeLessThan(200);
    // … zoomed further in, true to scale.
    for (let i = 0; i < 4; i++) {
      await page.mouse.wheel(0, -400);
      await page.clock.runFor(100);
    }
    await expect(page.locator("#scaleBadge")).toHaveText("Maßstabsgetreu");
    expect(Number((await surfaceParams(page))["fov"])).toBeLessThan(20);

    // Back out: the view widens to the widest, then only pulls against the ground (task 0039) …
    for (let i = 0; i < 5; i++) {
      await page.mouse.wheel(0, 400);
      await page.clock.runFor(100);
    }
    await expect(scene).toHaveAttribute("aria-label", /vom Boden in Köln gesehen/);
    // … more zoom lifts off and runs the same path back into orbit.
    for (let i = 0; i < 5; i++) {
      await page.mouse.wheel(0, 400);
      await page.clock.runFor(100);
    }
    await expect(scene).toHaveAttribute("aria-label", /die Erde mit geneigter Achse aus der Nähe/);
    expect((await surfaceParams(page))["desc"]).toBeNull();
    expect((await cameraParams(page)).dist).toBeGreaterThan(0.00013);
    expectNoProblems(problems);
  });

  test("the keyboard lands and looks around", async ({ page }) => {
    await pauseClock(page);
    await page.goto(CLOSE);
    await ready(page);
    const scene = page.locator("#scene");
    await scene.focus();
    // `+` zooms by 1.5: five presses (2.03 e-folds) complete the descent.
    for (let i = 0; i < 5; i++) await page.keyboard.press("+");
    await expect(scene).toHaveAttribute("aria-label", /vom Boden in Köln gesehen/);
    const before = await surfaceParams(page);
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowUp");
    const after = await surfaceParams(page);
    expect(Number(after["laz"])).toBeCloseTo((Number(before["laz"]) + 355) % 360, 0);
    expect(Number(after["lalt"])).toBeCloseTo(Number(before["lalt"]) + 5, 1);
    for (let i = 0; i < 5; i++) await page.keyboard.press("-");
    await expect(scene).toHaveAttribute("aria-label", /aus der Nähe/);
  });

  test("“Stand on the Earth”: readout, enlarge switch, place, link", async ({ page, isMobile }) => {
    const problems = trackProblems(page);
    await pauseClock(page);
    await page.goto("de/?d=2026-12-21T19:30Z");
    await ready(page);
    const scene = page.locator("#scene");
    const surface = page.getByRole("button", { name: "Auf der Erde stehen" });
    const enlarge = page.getByRole("button", { name: "Sonne und Mond immer vergrößern" });
    await expect(enlarge).toBeHidden();
    await expect(surface).toHaveAttribute("aria-pressed", "false");
    // The readout gives the place's sky in any view (Cologne by default; moon path page: same values).
    await expect(page.locator("#moonTxt")).toHaveText("57° über dem Horizont, Azimut 135° (SO)");
    await expect(page.locator("#sunTxt")).toHaveText("37° unter dem Horizont, Azimut 277° (W)");

    await surface.click();
    await expect(surface).toHaveAttribute("aria-pressed", "true");
    // The Sun is down, so the view turns to the Moon.
    await expect(scene).toHaveAttribute(
      "aria-label",
      /vom Boden in Köln gesehen, Blick nach Südosten, Nacht: Sonne 37° unter dem Horizont/,
    );
    const landed = await surfaceParams(page);
    expect(Number(landed["laz"])).toBeCloseTo(135, 0);
    // Mostly sky (task 0046): looking well up – about 50° in a wide figure, more on a tall phone.
    expect(Number(landed["lalt"])).toBeGreaterThan(isMobile ? 55 : 40);
    await expect(page.locator('#figLabels [data-label="compass.compassSE"]')).toHaveText("SO");
    await expect(page.locator('#figLabels [data-label="skyMoon"]')).toBeVisible();

    // The wide view enlarges Sun and Moon by itself (task 0040); zoomed in, they are true to scale …
    await expect(page.locator("#scaleBadge")).toHaveText(/Sonne und Mond ×\d+ vergrößert/);
    await scene.focus();
    for (let i = 0; i < 9; i++) await page.keyboard.press("+");
    await page.clock.runFor(100);
    await expect(page.locator("#scaleBadge")).toHaveText("Maßstabsgetreu");
    // … unless "always enlarge" is on: the badge says so, the link keeps it.
    await expect(enlarge).toBeVisible();
    const box = await enlarge.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
    const trueSize = await sceneShot(page);
    await enlarge.click();
    await expect(enlarge).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#scaleBadge")).toHaveText(
      "Nicht maßstabsgetreu – Sonne und Mond ×5 vergrößert",
    );
    expect(await sceneShot(page)).not.toBe(trueSize);
    expect((await surfaceParams(page))["big"]).toBe("1");

    // Another place: the sky, the link and the stored place follow.
    await page.locator("#place").selectOption({ label: "Sydney" });
    await expect(scene).toHaveAttribute("aria-label", /vom Boden in Sydney gesehen/);
    expect((await surfaceParams(page))["place"]).toBe("sydney");
    expect(await page.evaluate(() => localStorage.getItem("site.location"))).toBe(
      '{"lat":-33.87,"lon":151.21}',
    );

    if (!isMobile) {
      // A drag on the sky turns the look (the sky follows the mouse: drag right → look left);
      // zoomed in to about 5° across, 100 px are about half a degree.
      const lazBefore = Number((await surfaceParams(page))["laz"]);
      const c = await sceneCentre(page);
      await page.mouse.move(c.x, c.y);
      await page.mouse.down();
      await page.mouse.move(c.x + 100, c.y, { steps: 5 });
      await page.mouse.up();
      await page.clock.runFor(100);
      const lazAfter = Number((await surfaceParams(page))["laz"]);
      expect((lazBefore - lazAfter + 360) % 360).toBeGreaterThan(0.2);
      expect((lazBefore - lazAfter + 360) % 360).toBeLessThan(2);
    }

    // The link opens the same sky.
    const label = await scene.getAttribute("aria-label");
    await page.goto(page.url());
    await ready(page);
    await expect(scene).toHaveAttribute("aria-label", label ?? "");
    await expect(
      page.getByRole("button", { name: "Sonne und Mond immer vergrößern" }),
    ).toHaveAttribute("aria-pressed", "true");
    expectNoProblems(problems);
  });

  test("planets: points with labels at night, the readout and the aria-label name them (task 0037)", async ({
    page,
  }) => {
    const problems = trackProblems(page);
    await pauseClock(page);
    // 21 Feb. 2028, 20:00 in Cologne: Venus and Saturn close together in the west-south-west.
    await page.goto(
      "de/?d=2028-02-21T19:00Z&dist=0.00013&az=40&el=10&desc=1&laz=245&lalt=20&fov=70&place=cologne",
    );
    await ready(page);
    await expect(page.locator("#figLabels")).toHaveAttribute("data-mode", "surface");
    for (const name of ["venus", "saturn"]) {
      await expect(page.locator(`#figLabels [data-label="planet.${name}"]`)).toBeVisible();
    }
    // Jupiter is up in the east, behind the observer: no label.
    await expect(page.locator('#figLabels [data-label="planet.jupiter"]')).toBeHidden();
    await expect(page.locator("#planetsTxt")).toHaveText(
      "über dem Horizont: Venus, Jupiter und Saturn",
    );
    await expect(page.locator("#scene")).toHaveAttribute(
      "aria-label",
      /Am Himmel leuchten die Planeten Venus, Jupiter und Saturn\./,
    );
    expectNoProblems(problems);
  });

  test("the widest view on the ground shows east through south to west, the Moon enlarged (task 0040)", async ({
    page,
  }) => {
    const problems = trackProblems(page);
    await pauseClock(page);
    await page.goto(`${CLOSE}&desc=1&laz=180&lalt=15&fov=200`);
    await ready(page);
    for (const key of ["compassE", "compassS", "compassW"]) {
      await expect(page.locator(`#figLabels [data-label="compass.${key}"]`)).toBeVisible();
    }
    await expect(page.locator('#figLabels [data-label="skyMoon"]')).toBeVisible();
    await expect(page.locator("#scaleBadge")).toHaveText(/Sonne und Mond ×\d+ vergrößert/);
    expectNoProblems(problems);
  });

  test("touch: a pinch narrows the view on the ground", async ({ page, isMobile }) => {
    test.skip(!isMobile, "touch: mobile project (Pixel 7)");
    await pauseClock(page);
    await page.goto(`${CLOSE}&desc=1&laz=135&lalt=20&fov=70`);
    await ready(page);
    await page.locator("#scene").scrollIntoViewIfNeeded();
    const before = await sceneShot(page);
    await pinch(page, await sceneCentre(page), 120);
    await page.clock.runFor(100);
    expect(await sceneShot(page)).not.toBe(before);
    expect(Number((await surfaceParams(page))["fov"])).toBeLessThan(40);
  });
});

test.describe("camera, animated", () => {
  test("a preset flies there smoothly", async ({ page }) => {
    await pauseClock(page);
    await page.goto("de/?d=2026-09-23T10:00Z");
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
    await page.goto("pl/");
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

test.describe("labels, things to try, aria-label (task 0030)", () => {
  /** Boxes of the labels on show, relative to the figure. */
  async function shownLabels(page: Page) {
    return page.locator("#figLabels .fig-label:not(.off)").evaluateAll((els) =>
      els
        .filter((el) => getComputedStyle(el).display !== "none")
        .map((el) => {
          const r = el.getBoundingClientRect();
          return {
            key: (el as HTMLElement).dataset["label"] ?? "",
            x: r.x,
            y: r.y,
            w: r.width,
            h: r.height,
          };
        }),
    );
  }
  const overlap = (a: { x: number; y: number; w: number; h: number }, b: typeof a): boolean =>
    a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  for (const lang of ["fr", "pl"]) {
    test(`space labels name the bodies and orbits and never overlap (${lang})`, async ({
      page,
    }) => {
      await pauseClock(page);
      // A week after new moon: the Moon stands clear of the Earth.
      await page.goto(`${lang}/?d=2026-03-27T12:00Z`);
      await page.clock.runFor(200);
      await ready(page);
      await expect(page.locator("#figLabels")).toHaveAttribute("data-mode", "space");
      const labels = await shownLabels(page);
      const keys = labels.map((l) => l.key);
      expect(keys).toEqual(expect.arrayContaining(["sun", "earth", "moon"]));
      const chips = await page.locator("#viewControls .chip, #scaleBadge").evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return { key: el.id, x: r.x, y: r.y, w: r.width, h: r.height };
        }),
      );
      const fig = await page.locator("#scene").boundingBox();
      for (const [i, a] of labels.entries()) {
        for (const b of [...labels.slice(i + 1), ...chips])
          expect(overlap(a, b), `${a.key} / ${b.key}`).toBe(false);
        // Inside the figure.
        expect(a.x).toBeGreaterThanOrEqual(fig?.x ?? 0);
        expect(a.x + a.w).toBeLessThanOrEqual((fig?.x ?? 0) + (fig?.width ?? 0));
      }
    });
  }

  test("“One day”: close to the Earth, an hour per second, time running", async ({ page }) => {
    const problems = trackProblems(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await pauseClock(page);
    await page.goto("de/?d=2026-03-20T12:00Z");
    await ready(page);
    await expect(page.locator("#play")).toHaveText("Zeit laufen lassen");
    await page.getByRole("button", { name: "Aus dem All ansehen" }).click();
    await expect(page.locator("#speed")).toHaveValue("hour");
    await expect(page.locator("#play")).toHaveText("Zeit anhalten");
    await page.clock.runFor(200);
    expect((await cameraParams(page)).dist).toBeCloseTo(0.003, 6);
    await expect(page.locator('#figLabels [data-label="terminator"]')).toBeVisible();
    await expect(page.locator('#figLabels [data-label="axis"]')).toBeVisible();

    await page.getByRole("button", { name: "Vom Boden ansehen" }).click();
    await page.clock.runFor(200);
    await expect(page.locator("#viewSurface")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#figLabels")).toHaveAttribute("data-mode", "surface");

    await page.getByRole("button", { name: "Ein Jahr ansehen" }).click();
    await expect(page.locator("#speed")).toHaveValue("week");
    await page.getByRole("button", { name: "18,6 Jahre ansehen" }).click();
    await expect(page.locator("#speed")).toHaveValue("month");
    await page.getByRole("button", { name: "Mondbahn von oben ansehen" }).click();
    await expect(page.locator("#speed")).toHaveValue("day");
    expectNoProblems(problems);
  });

  test("while time runs, the aria-label changes at most once a second", async ({ page }) => {
    await pauseClock(page);
    await page.goto("de/?d=2026-03-20T12:00Z");
    await ready(page);
    await page.locator("#speed").selectOption("hour");
    const scene = page.locator("#scene");
    const seen = new Set<string>();
    for (let i = 0; i < 30; i++) {
      await page.clock.runFor(100);
      seen.add((await scene.getAttribute("aria-label")) ?? "");
    }
    // 3 s at an hour per second: three hours pass, the label (to the minute) changes ≤ 4 times.
    expect(seen.size).toBeGreaterThanOrEqual(2);
    expect(seen.size).toBeLessThanOrEqual(4);
  });
});

test("without WebGL the page explains why and links the other explainers", async ({ page }) => {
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
  await page.goto("de/");
  await expect(page.locator("#noWebgl")).toBeVisible();
  await expect(page.locator("#noWebgl")).toContainText("WebGL");
  await expect(page.locator("#scene")).toBeHidden();
  await expect(page.locator("#timeControls")).toBeHidden();
  await expect(page.locator("#tryIt")).toBeHidden();
  // The start page (task 0044) still leads somewhere: the pages that need no 3D.
  const links = page.locator("#noWebgl a");
  await expect(links).toHaveText(["Mondbahn", "Sonnenuntergang"]);
  await page.setViewportSize({ width: 360, height: 800 });
  for (const link of await links.all()) {
    expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  }
  await links.first().click();
  await expect(page).toHaveURL(/\/de\/moon-path\.html$/);
  expectNoProblems(problems);
});

test("no horizontal scroll at 360 px", async ({ page }) => {
  await page.goto("pl/");
  await expectNoHorizontalScrollAt360(page);
});
