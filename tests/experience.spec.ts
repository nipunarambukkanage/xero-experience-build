import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("the experience renders, protects indexing, and fits the viewport", async ({
  page,
  request,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const response = await page.goto("/experience");
  await expect(page).toHaveTitle("What We Can Build | Position Xero");
  expect(response?.headers()["x-robots-tag"]).toContain("noindex");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Disallow: /");
  await expect(page.locator("h1")).toContainText("Web design and SEO");
  await expect(page.locator(".project-step")).toHaveCount(7);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await expect(page.locator("html")).toHaveClass(/has-webgl/, { timeout: 30000 });
  await expect(page.locator(".scene-stage canvas")).toBeVisible();
  await page.screenshot({ path: `test-results/hero-${test.info().project.name}.png` });
  expect(errors).toEqual([]);
});

test("calculator sliders and the backend agree", async ({ page, request }) => {
  await page.goto("/experience#calculator");
  await expect(page.getByTestId("annual-revenue")).toHaveText("R135,000");
  const worth = page.getByLabel("What’s a new customer worth to you?");
  await worth.focus();
  await worth.press("End");
  await expect(page.getByTestId("annual-revenue")).toHaveText("R1,080,000");
  const contact = page.locator(".calculator .text-link");
  await expect(contact).toHaveAttribute("href", "https://www.positionxero.com/contact");
  await contact.click({ trial: true });
  const response = await request.post("/api/calculate", {
    data: { worth: 20000, leads: 30, close: 15 },
  });
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ customers: 4.5, monthly: 90000, yearly: 1080000 });
  expect(
    (await request.post("/api/calculate", { data: { worth: -1, leads: 30, close: 15 } })).status(),
  ).toBe(400);
  expect(
    (
      await request.post("/api/calculate", {
        data: "invalid",
        headers: { "content-type": "application/json" },
      })
    ).status(),
  ).toBe(400);
  expect(
    (
      await request.post("/api/calculate", {
        data: "plain text",
        headers: { "content-type": "text/plain" },
      })
    ).status(),
  ).toBe(415);
});

test("navigation works on touch and keyboard", async ({ page, isMobile }) => {
  await page.goto("/experience");
  if (isMobile) {
    const toggle = page.locator(".menu-toggle");
    await toggle.click();
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
  } else {
    await page.getByRole("link", { name: "SCROLL TO EXPLORE" }).click();
    await expect(page.locator("h1")).toBeVisible();
    await page
      .getByRole("navigation", { name: "Experience chapters" })
      .getByRole("link", { name: "CALCULATOR", exact: true })
      .click();
    await expect(page).toHaveURL(/#calculator$/);
  }
});

test("reduced motion and unavailable WebGL keep the experience usable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/experience#calculator");
  await expect(page.locator(".fallback-cross")).toBeVisible();
  await expect(page.getByTestId("annual-revenue")).toHaveText("R135,000");
  await expect(page.locator("html")).not.toHaveClass(/has-webgl/);
  await expect(page.getByRole("button", { name: "Reduce animation" })).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.getByRole("button", { name: "Reduce animation" }).click();
  await expect(page.getByRole("button", { name: "Enable animation" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("visible interface passes WCAG accessibility checks", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/experience");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("compact phone and tablet layouts stay within the viewport", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height] of [
    [320, 568],
    [390, 664],
    [390, 844],
    [768, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/experience");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await expect(page.locator(".site-header")).toBeVisible();
    if (width <= 700) {
      const button = page.locator(".opening-copy .pill");
      const cue = page.locator(".explore-cue");
      await expect(button).toBeVisible();
      await expect(cue).toBeVisible();
      const buttonBottom = await button.evaluate((e) => e.getBoundingClientRect().bottom);
      const cueTop = await cue.evaluate((e) => e.getBoundingClientRect().top);
      expect(cueTop).toBeGreaterThanOrEqual(buttonBottom);
    }
  }
});

test("opening, scroll narrative, project carousel and chapter boundaries", async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/experience");
  await expect(page.getByRole("link", { name: "SCROLL TO EXPLORE" })).toBeVisible();
  if (!isMobile) await expect(page.locator(".news a")).toHaveCount(3);
  await page.getByRole("link", { name: "SCROLL TO EXPLORE" }).click();
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator(".opening")).toHaveAttribute("inert", "");
  for (const [index, title] of [
    "Cognexa",
    "Tiny Homes SA",
    "Otaku Kulture",
    "Cajee Botes",
    "Vital Socks",
    "Austek Engineering",
    "Peak Leads",
  ].entries()) {
    await page.evaluate((i) => {
      const proof = document.getElementById("proof")!;
      const step = proof.offsetTop + ((i + 0.85) * (proof.offsetHeight - innerHeight)) / 7.55;
      scrollTo({ top: step, behavior: "instant" });
    }, index);
    const current = page.locator(".project-step:not([inert])");
    await expect(current.locator("h2")).toHaveText(title);
    await expect(current.locator(".project-preview")).toBeInViewport();
    await expect(current.locator(".project-copy")).toHaveCSS("opacity", "1");
  }
  await page.locator("#founders").scrollIntoViewIfNeeded();
  await expect(page.locator(".chapter-nav")).toHaveAttribute("inert", "");
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(page.locator(".opening")).not.toHaveAttribute("inert", "");
});
test("WebGL failures preserve a usable interface", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (type: string, ...args: unknown[]) {
        return type.startsWith("webgl") ? null : Reflect.apply(original, this, [type, ...args]);
      },
    });
  });
  await page.goto("/experience");
  await page.locator(".explore-cue").click();
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator(".fallback-cross")).toBeVisible();
  await expect(page.locator("html")).not.toHaveClass(/has-webgl/);
});

test("the project controls follow scrolling, keys and touch without trapping focus", async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/experience");
  await page.getByRole("link", { name: "SCROLL TO EXPLORE" }).click();
  await page.getByRole("link", { name: "PROOF", exact: true }).click();
  const gallery = page.getByRole("region", { name: "Selected projects" });
  const next = gallery.getByRole("button", { name: "Next project" });
  const previous = gallery.getByRole("button", { name: "Previous project" });
  const current = gallery.locator(".project-step:not([inert])");
  await expect(current.locator("h2")).toHaveText("Cognexa");
  await expect(next).toBeInViewport();
  await expect(previous).toBeDisabled();
  if (isMobile) {
    const client = await page.context().newCDPSession(page);
    const frame = await current.locator(".project-preview").boundingBox();
    if (!frame) throw new Error("Missing project preview");
    const y = frame.y + frame.height / 2;
    for (const fraction of [0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2]) {
      await client.send("Input.dispatchTouchEvent", {
        type: fraction === 0.8 ? "touchStart" : "touchMove",
        touchPoints: [{ x: frame.x + frame.width * fraction, y }],
      });
    }
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await client.detach();
  } else {
    await next.click();
  }
  await expect(current.locator("h2")).toHaveText("Tiny Homes SA");
  await expect(gallery.getByRole("status")).toHaveText("02 / 07");
  await next.press("ArrowRight");
  await expect(current.locator("h2")).toHaveText("Otaku Kulture");
  await next.press("ArrowLeft");
  await expect(current.locator("h2")).toHaveText("Tiny Homes SA");
  await previous.click();
  await expect(previous).toBeDisabled();
  await expect(current.locator("h2")).toHaveText("Cognexa");
  await next.focus();
  await page.keyboard.press("Tab");
  await expect(current.getByRole("link", { name: "Cognexa", exact: true })).toBeFocused();
});

test("the experience runs with local resources and every illustration decodes", async ({
  page,
  baseURL,
}) => {
  const offsite: string[] = [];
  const origin = new URL(baseURL!).origin;
  page.on("request", (request) => {
    const resource = new URL(request.url());
    if (/^https?:$/.test(resource.protocol) && resource.origin !== origin)
      offsite.push(resource.href);
  });
  await page.goto("/experience");
  await expect(page.locator("html")).toHaveClass(/has-webgl/, { timeout: 30000 });
  const images = await page.locator("main img").evaluateAll(async (elements) => {
    return Promise.all(
      elements.map(async (element) => {
        const image = element as HTMLImageElement;
        image.loading = "eager";
        await image.decode();
        return new URL(image.currentSrc).href;
      }),
    );
  });
  expect(new Set(images).size).toBe(11);
  for (const image of images) expect(new URL(image).origin).toBe(origin);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.getByRole("link", { name: "SCROLL TO EXPLORE" }).click();
  await page.getByRole("link", { name: "PROOF", exact: true }).click();
  const gallery = page.getByRole("region", { name: "Selected projects" });
  await expect(gallery.locator(".project-step:not([inert]) .project-copy")).toHaveCSS(
    "opacity",
    "1",
  );
  await gallery.getByRole("button", { name: "Next project" }).click();
  await expect(gallery.locator(".project-step:not([inert]) h2")).toHaveText("Tiny Homes SA");
  await expect(gallery.locator(".project-step:not([inert]) .project-copy")).toHaveCSS(
    "opacity",
    "1",
  );
  expect(offsite).toEqual([]);
});

test("the white chapters follow the scroll in both directions", async ({ page }) => {
  await page.goto("/experience");
  const root = page.locator("html");
  const stage = page.locator(".scene-stage");
  const jump = (id: string, gap: number) =>
    page.evaluate(
      ({ id, gap }) => {
        const height = document.querySelector(".scene-stage")!.clientHeight;
        const top = document.getElementById(id)!.offsetTop - height * gap;
        window.scrollTo({ top, behavior: "instant" });
      },
      { id, gap },
    );
  const edge = () =>
    stage.evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue("--edge")));

  await expect(root).toHaveClass(/scroll-motion/);
  await jump("position-zero", 1.45);
  await expect(stage).toHaveAttribute("data-surface", "dark");
  await jump("position-zero", 0.86);
  await expect(stage).toHaveAttribute("data-surface", "enter");
  const firstEdge = await edge();
  expect(firstEdge).toBeGreaterThan(50);
  await expect(root).toContainClass("paper-nav");
  await expect(root).not.toContainClass("paper");
  await jump("position-zero", 0.58);
  await expect.poll(edge).toBeLessThan(firstEdge);
  await expect(page.locator(".position-statements li").last()).toHaveCSS("opacity", "0");
  await jump("position-zero", 0.1);
  await expect(stage).toHaveAttribute("data-surface", "light");
  await expect(root).toContainClass("paper");
  await expect(page.locator(".position-content > p")).toHaveCSS("opacity", "1");
  await expect(page.locator(".position-content h2")).toBeInViewport();
  await jump("calculator", 0);
  await expect(stage).toHaveAttribute("data-surface", "light");
  await expect(page.locator(".calculator")).toHaveCSS("opacity", "1");
  await jump("method", 0.1);
  await expect(page.locator(".method-note")).toHaveCSS("opacity", "1");
  await expect(page.locator(".method-content")).toHaveCSS("opacity", "1");
  await jump("services", 0.55);
  await expect(stage).toHaveAttribute("data-surface", "leave");
  await jump("services", 0);
  await expect(stage).toHaveAttribute("data-surface", "dark");
  await expect(root).not.toHaveClass(/paper/);
  await expect(page.locator("#services")).toHaveCSS("opacity", "1");
  await jump("position-zero", 0.86);
  await expect(stage).toHaveAttribute("data-surface", "enter");
  await expect.poll(edge).toBe(firstEdge);
  await jump("position-zero", 1.45);
  await expect(page.locator("#proof")).not.toHaveAttribute("inert", "");
  await expect(stage).toHaveAttribute("data-surface", "dark");
});

test("the white chapters stay legible with motion paused or disabled", async ({ page }) => {
  await page.goto("/experience#position-zero");
  const root = page.locator("html");
  const stage = page.locator(".scene-stage");
  await expect(stage).toHaveAttribute("data-surface", "light");
  await expect(page.locator(".position-content h2")).toBeInViewport();
  const before = await page.evaluate(() => window.scrollY);
  await page.getByRole("button", { name: "Reduce animation" }).click();
  await expect(root).not.toHaveClass(/scroll-motion/);
  await expect(page.locator(".position-content")).toHaveCSS("transform", "none");
  await expect(page.locator(".position-statements li").last()).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "Enable animation" }).click();
  await expect(stage).toHaveAttribute("data-surface", "light");
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(root).not.toHaveClass(/scroll-motion/);
  for (const id of ["position-zero", "calculator", "method"]) {
    await expect(page.locator("#" + id)).toHaveCSS("background-color", "rgb(255, 255, 255)");
  }
  await expect(page.locator(".method-note")).toHaveCSS("opacity", "1");
  await expect(page.locator(".method-content")).toHaveCSS("transform", "none");
});
