import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { sitePath } from "./site-path";

test("homepage communicates what, where, and when", async ({ page }) => {
  await page.goto(sitePath());
  await expect(page.getByRole("heading", { level: 1, name: /the next frontier/i })).toBeVisible();
  await expect(page.getByText("AMMAN + AQABA", { exact: true })).toBeVisible();
  await expect(page.getByText("13—14 NOV 2026", { exact: true })).toBeVisible();
  await expect(page.locator("body")).not.toHaveCSS("overflow-x", "scroll");
});

test("registration provides guardian guidance without collecting personal data", async ({ page }) => {
  await page.goto(sitePath("/register/"));
  await expect(page.getByText("Under 18?", { exact: true })).toBeVisible();
  await expect(page.locator(".registration-guide__minor")).toContainText("parent or legal guardian");
  await expect(page.locator("form, input, select, textarea")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Register on Space Apps", exact: true })).toHaveAttribute("href", "https://www.spaceappschallenge.org/2026/");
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

test("registration gives Amman and Aqaba the correct official destinations", async ({ page }) => {
  await page.goto(sitePath("/register/"));
  await expect(page.getByRole("link", { name: "Amman Local Event", exact: true })).toHaveAttribute("href", "https://www.spaceappschallenge.org/2026/local-events/amman/");
  await expect(page.getByRole("link", { name: "Find Aqaba in the directory", exact: true })).toHaveAttribute("href", "https://www.spaceappschallenge.org/2026/local-events/");
  await expect(page.getByText(/No personal details are collected/)).toBeVisible();
  const official = page.getByRole("link", { name: "Register on Space Apps", exact: true });
  await official.focus();
  await expect(official).toBeFocused();
  await expect(official).toHaveAttribute("target", "_blank");
  await expect(official).toHaveAttribute("rel", "noreferrer");
});

test("reduced motion leaves revealed content visible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(sitePath());
  await expect(page.locator(".reveal").first()).toHaveCSS("opacity", "1");
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
});

for (const route of ["/", "/register", "/2025", "/privacy"]) {  // new routes are covered in routes.spec.ts
  test(`${route} has no serious accessibility violations`, async ({ page }) => {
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
