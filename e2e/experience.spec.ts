import { expect, test, type Page } from "@playwright/test";
import { previewOrigin, sitePath } from "./site-path";

function currentFlightPath(page: Page) {
  const layout = (page.viewportSize()?.width || 1440) <= 900 ? "mobile" : "desktop";
  return page.locator(`[data-flight-map="${layout}"] .flight-path--progress`);
}

test("motion can be paused, resumed and disabled by a live OS preference", async ({ page }) => {
  await page.goto(sitePath());
  const canvas = page.locator(".hero canvas");
  await expect(canvas).toHaveAttribute("data-state", "active");
  await page.getByRole("button", { name: "Pause motion", exact: true }).click();
  await expect(canvas).toHaveAttribute("data-state", "static");
  await expect(page.locator(".hero__satellite")).toHaveCSS("animation-play-state", "paused");
  await expect(currentFlightPath(page)).toHaveCSS("stroke-dashoffset", "0px");
  await page.getByRole("button", { name: "Resume motion", exact: true }).click();
  await expect(canvas).toHaveAttribute("data-state", "active");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("button", { name: "Reduced motion enabled" })).toBeDisabled();
  await expect(canvas).toHaveAttribute("data-state", "static");
  await expect(page.locator(".reveal").first()).toHaveCSS("opacity", "1");
  await expect(currentFlightPath(page)).toHaveCSS("stroke-dashoffset", "0px");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(canvas).toHaveAttribute("data-state", "active");
  await page.locator("#jordan").scrollIntoViewIfNeeded();
  await expect(canvas).toHaveAttribute("data-state", "offscreen");
});

test("journey waypoints support keyboard navigation and track the selected chapter", async ({ page }) => {
  await page.goto(sitePath());
  await expect(page.locator(".journey-flight")).toHaveAttribute("data-active", "0");
  const waypoint = page.getByRole("link", { name: "NOV 13—14: Space Apps weekend", exact: true });
  await waypoint.scrollIntoViewIfNeeded();
  await waypoint.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#journey-step-3")).toBeFocused();
  await expect(page).toHaveURL(/#journey-step-3$/);
  await expect(page.locator(".journey-flight")).toHaveAttribute("data-active", "3");
  const geometry = await page.locator("#journey-step-3").evaluate((element) => ({
    top: element.getBoundingClientRect().top,
    header: document.querySelector(".site-header")!.getBoundingClientRect().bottom,
    diagram: document.querySelector(".journey-flight__visual")!.getBoundingClientRect().bottom,
    compact: innerWidth <= 900
  }));
  expect(geometry.top).toBeGreaterThan(geometry.compact ? geometry.diagram : geometry.header);
  await expect(waypoint).toHaveAttribute("aria-current", "step");
  const stroke = await currentFlightPath(page).evaluate((element) => parseFloat(getComputedStyle(element).strokeDashoffset));
  expect(stroke).toBeGreaterThan(0.05);
  expect(stroke).toBeLessThan(0.5);
});

test("all content and the complete journey survive without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(`${previewOrigin}${sitePath()}`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".journey-chapter")).toHaveCount(6);
  await expect(page.locator('.flight-map--desktop .flight-path--progress')).toHaveCSS("stroke-dashoffset", "0px");
  await expect(page.locator(".flight-mobile-nav a")).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator(".reveal").first()).toHaveCSS("opacity", "1");
  await expect(page.locator(".hero__actions a").first()).toHaveAttribute("href", sitePath("/register/"));
  await context.close();
});

test("the static build exposes no registration API", async ({ request }) => {
  const response = await request.get(sitePath("/api/register/"));
  expect(response.status()).toBe(404);
  const html = await response.text();
  expect(html).toContain("This coordinate");
});

test("registration navigation and archive navigation survive static route transitions", async ({ page }) => {
  await page.goto(sitePath());
  await page.locator(".hero__actions .button--primary").click();
  await expect(page).toHaveURL(new RegExp("/register/$"));
  // /register was a link-out to the official platform until phase 4; it is now
  // the form itself, and the official step moved to the confirmation page.
  await expect(page.getByRole("heading", { level: 1, name: "REGISTER NOW" })).toBeVisible();
  await expect(page.locator(".registration-form")).toBeVisible();
  await expect(page.locator(".header-register")).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: /home$/i }).first().click();
  await expect(page.locator(".hero")).toHaveAttribute("data-entered", "true");
  await page.locator(".archive-callout a").click();
  await expect(page).toHaveURL(new RegExp("/2025/$"));
  await expect(page.locator('.desktop-nav a[href$="/2025/"]')).toHaveAttribute("aria-current", "page");
  await page.reload();
  await expect(page.locator(".archive-hero h1")).toContainText("2025");
});

test("public assets and metadata are served from the domain root", async ({ page, request }) => {
  // Was "retain the Pages base path". Inverted by the move to Vercel: the base
  // path was the repo name and existed only because Pages serves project sites
  // from a sub-path. An asset URL carrying it now would 404.
  for (const route of ["/", "/register/", "/2025/", "/privacy/"]) {  // /register/ now has a form
    await page.goto(sitePath(route));
    const assets = await page.locator("img").evaluateAll(images => images.map(img => img.getAttribute("src")));
    for (const asset of assets) {
      expect(asset, "assets must be root-relative").toMatch(/^\/(images|_next)\//);
      expect(asset).not.toContain("Nasa_space_app");
      expect((await request.get(asset!)).status()).toBe(200);
    }
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical).not.toMatch(/localhost|127\.0\.0\.1/);
    expect(canonical).not.toContain("github.io");
    expect(canonical).toContain(route);
    // /register/ carries the registration form since phase 4; the other three
    // static routes still collect nothing.
    await expect(page.locator("form")).toHaveCount(route === "/register/" ? 1 : 0);
  }
});

test("direct routes render without hydration or runtime errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("response", (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  for (const route of ["/", "/register", "/2025", "/privacy"]) {
    const response = await page.goto(sitePath(route));
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("data-motion", /on|paused/);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
});
