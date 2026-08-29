import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { sitePath } from "./site-path";

test("homepage communicates what, where, and when", async ({ page }) => {
  await page.goto(sitePath());
  // The hero names the event, not the theme: the brief replaced "THE NEXT /
  // FRONTIER" with the event name. The theme keeps its own section below.
  await expect(page.getByRole("heading", { level: 1, name: /NASA Space Apps Challenge/i })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Amman & Aqaba 2026");
  await expect(page.getByText("13–14 November 2026", { exact: true })).toBeVisible();
  await expect(page.getByText("Amman & Aqaba, Jordan", { exact: true })).toBeVisible();
  await expect(page.locator("#frontier-title")).toHaveText("The Next Frontier");
  await expect(page.locator("body")).not.toHaveCSS("overflow-x", "scroll");
});

test("mobile navigation manages focus and closes with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(sitePath());

  const trigger = page.getByRole("button", { name: "Open navigation" });
  await trigger.click();
  await expect(page.getByRole("link", { name: "01 HOME", exact: true })).toBeFocused();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");

  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open navigation" })).toBeFocused();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeHidden();
});

test("reduced motion leaves revealed content visible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(sitePath());
  await expect(page.locator(".reveal").first()).toHaveCSS("opacity", "1");
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
});

// /register is covered in registration.spec.ts; the other new routes in routes.spec.ts
for (const route of ["/", "/2025", "/privacy"]) {
  test(`${route} has no serious accessibility violations`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // settled page; see routes.spec.ts
    await page.goto(sitePath(route));
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const serious = results.violations.filter((violation) => ["serious", "critical"].includes(violation.impact || ""));
    const summary = serious.map((violation) => ({
      id: violation.id,
      nodes: violation.nodes.map((node) => ({ target: node.target, message: node.failureSummary }))
    }));
    expect(summary).toEqual([]);
  });
}
