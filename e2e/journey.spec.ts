import { expect, test } from "@playwright/test";
import { sitePath } from "./site-path";

test.afterEach(async ({ page }, info) => {
  if (info.status === info.expectedStatus) return;
  await info.attach("journey-state", { contentType: "application/json", body: JSON.stringify(await page.evaluate(() => ({
    scroll: scrollY, viewport: [innerWidth, innerHeight],
    journey: document.querySelector<HTMLElement>(".journey-flight")?.dataset,
    chapters: [...document.querySelectorAll(".journey-chapter")].map(el => el.getBoundingClientRect().top),
    paths: [...document.querySelectorAll(".flight-path--progress")].map(el => getComputedStyle(el).strokeDashoffset)
  }))) });
});

test("waypoint focus previews its chapter and adjacent path without changing reading progress", async ({ page }) => {
  await page.goto(sitePath());
  await expect(page.locator(".journey-flight")).toHaveAttribute("data-active", "0");
  const waypoint = page.getByRole("link", { name: "SEP 17: Summaries + team formation", exact: true });
  await waypoint.scrollIntoViewIfNeeded();
  await waypoint.focus();
  await expect(waypoint).toHaveAttribute("data-preview", "true");
  await expect(page.locator(".journey-chapter").nth(1)).toHaveAttribute("data-preview", "true");
  await expect(page.locator(".flight-preview")).toContainText("Summaries + team formation");
  const map = page.locator(`[data-flight-map="${(page.viewportSize()?.width || 1440) <= 900 ? "mobile" : "desktop"}"]`);
  await expect(map.locator('[data-flight-segment][data-highlight="true"]')).toHaveCount(2);
  await expect(map.locator('[data-flight-segment="0"]')).toHaveCSS("opacity", "0.8");
  await page.keyboard.press("Enter");
  await expect(page.locator("#journey-step-1")).toBeFocused();
  await expect(waypoint).toHaveAttribute("aria-current", "step");
  await expect(page.locator(".journey-chapter").nth(0)).toHaveAttribute("data-travel", "passed");
  await expect(page.locator(".journey-chapter").nth(2)).toHaveAttribute("data-travel", "ahead");
});

test("mobile has full-sized waypoint navigation and a chapter-aligned vertical route", async ({ page, isMobile }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(sitePath());
  await expect(page.locator(".journey-flight")).toHaveAttribute("data-mobile-ready", "true");
  await expect(page.locator(".flight-map--desktop")).toBeHidden();
  const waypoint = page.getByRole("link", { name: "NOV 13—14: Space Apps weekend", exact: true });
  await waypoint.scrollIntoViewIfNeeded();
  if (isMobile) await waypoint.tap(); else await waypoint.click();
  await expect(page.locator("#journey-step-3")).toBeFocused();
  await expect(waypoint).toHaveAttribute("aria-current", "step");
  const size = await waypoint.boundingBox();
  expect(size!.width).toBeGreaterThanOrEqual(44);
  expect(size!.height).toBeGreaterThanOrEqual(44);
  expect(await page.locator(".journey-flight__visual").evaluate(el => el.clientHeight)).toBeLessThan(190);
  const alignment = await page.locator(".journey-chapter__node").nth(3).evaluate(node => {
    const map = document.querySelector<SVGSVGElement>(".flight-map--mobile")!;
    const path = map.querySelector<SVGPathElement>('[data-flight-segment="2"]')!;
    const endpoint = path.getPointAtLength(path.getTotalLength());
    const screen = new DOMPoint(endpoint.x, endpoint.y).matrixTransform(map.getScreenCTM()!);
    const rect = node.getBoundingClientRect();
    return Math.hypot(screen.x - rect.left - rect.width / 2, screen.y - rect.top - rect.height / 2);
  });
  expect(alignment).toBeLessThan(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("native scroll draws the route and advances the signal", async ({ page }) => {
  await page.goto(sitePath());
  await expect(page.locator(".journey-flight")).toHaveAttribute("data-active", "0");
  const first = page.getByRole("link", { name: "AUG 26: Registration opens", exact: true });
  await first.scrollIntoViewIfNeeded();
  await first.click();
  await expect(first).toHaveAttribute("aria-current", "step");
  await expect.poll(() => page.locator(".journey-chapter").first().evaluate(el => {
    const line = innerWidth > 900 ? innerHeight * .52 : document.querySelector<HTMLElement>(".site-header")!.offsetHeight + document.querySelector<HTMLElement>(".journey-flight__visual")!.offsetHeight + 24;
    return Math.abs(el.getBoundingClientRect().top - line);
  })).toBeLessThan(2);
  const map = page.locator(`[data-flight-map="${(page.viewportSize()?.width || 1440) <= 900 ? "mobile" : "desktop"}"]`);
  const path = map.locator(".flight-path--progress");
  await expect.poll(() => path.evaluate(el => parseFloat(getComputedStyle(el).strokeDashoffset))).toBeGreaterThan(.98);
  const start = await map.locator(".flight-signal").getAttribute("transform");
  await page.mouse.wheel(0, 360);
  await expect.poll(() => path.evaluate(el => parseFloat(getComputedStyle(el).strokeDashoffset))).toBeLessThan(.9);
  expect(await map.locator(".flight-signal").getAttribute("transform")).not.toBe(start);
  await page.getByRole("link", { name: "JAN 2027: Global winners", exact: true }).click();
  await expect.poll(() => path.evaluate(el => parseFloat(getComputedStyle(el).strokeDashoffset))).toBeLessThan(.003);
});

test("resizing the journey rebuilds geometry and reduced motion preserves waypoint access", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(sitePath());
  await expect(page.locator(".journey-flight")).toHaveAttribute("data-active", "0");
  await page.setViewportSize({ width: 430, height: 932 });
  const waypoint = page.getByRole("link", { name: "OCT 28: Challenge statements", exact: true });
  await waypoint.scrollIntoViewIfNeeded();
  await waypoint.click();
  await expect(waypoint).toHaveAttribute("aria-current", "step");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".flight-map--mobile .flight-path--progress")).toHaveCSS("stroke-dashoffset", "0px");
  await expect(page.locator(".flight-map--mobile .flight-signal")).toBeHidden();
  const next = page.getByRole("link", { name: "DEC: Global review", exact: true });
  await next.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#journey-step-4")).toBeFocused();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(next).toHaveAttribute("aria-current", "step");
});

test("city links connect to real Local Leads, and the nav marks the route not a section", async ({ page, isMobile }) => {
  await page.goto(sitePath());
  const link = page.getByRole("link", { name: "Meet the Aqaba Local Lead", exact: true });
  if (isMobile) await link.tap(); else await link.click();
  await expect(page).toHaveURL(/#lead-aqaba$/);
  await expect(page.locator("#lead-aqaba")).toBeInViewport();
  // The nav carried homepage section anchors until phase 3; it now carries the
  // client's nine routes, so scrolling must not mark anything but HOME.
  await expect(page.locator('.desktop-nav a[href="/"]')).toHaveAttribute("aria-current", "page");
  await page.locator(".organizer__grid").evaluate(el => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 120, behavior: "instant" }));
  await expect(page.locator(".desktop-nav [aria-current]")).toHaveCount(1);
  await page.locator(".site-footer").scrollIntoViewIfNeeded();
  await expect(page.locator(".desktop-nav [aria-current]")).toHaveCount(1);
});

test("mobile menu releases scroll when the layout changes to desktop", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(sitePath());
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await expect(page.locator(".site-header")).not.toHaveAttribute("data-open");
  await expect(page.locator(".desktop-nav")).toBeVisible();
});
