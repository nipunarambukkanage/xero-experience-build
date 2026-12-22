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
  await expect(page.locator("html")).toHaveClass(/has-webgl/);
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
  for (const width of [320, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/experience");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await expect(page.locator(".site-header")).toBeVisible();
  }
});
