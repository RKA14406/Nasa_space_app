import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("homepage communicates what, where, and when", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /the next frontier/i })).toBeVisible();
  await expect(page.getByText("AMMAN + AQABA", { exact: true })).toBeVisible();
  await expect(page.getByText("14—15 NOV 2026", { exact: true })).toBeVisible();
  await expect(page.locator("body")).not.toHaveCSS("overflow-x", "scroll");
});

test("under-18 registration explains and requires the guardian flow", async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("Under 18").check();
  await expect(page.getByText("Parent or legal guardian required")).toBeVisible();
  await page.getByRole("button", { name: /record local registration/i }).click();
  await expect(page.locator(".error-summary")).toContainText("Review the highlighted fields");
});

test("mobile navigation manages focus and closes with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const trigger = page.getByRole("button", { name: "Open navigation" });
  await trigger.click();
  await expect(page.getByRole("link", { name: /mission/i })).toBeFocused();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");

  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open navigation" })).toBeFocused();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeHidden();
});

test("local registration persists and preserves the separate official step", async ({ page }) => {
  await page.goto("/register");
  await page.locator("#fullName").fill("Playwright Participant");
  await page.locator("#email").fill(`playwright-${Date.now()}@example.com`);
  await page.locator("#participantProfile").selectOption("student");
  await page.locator("#teamStatus").selectOption("looking");
  await page.locator('input[name="skills"][value="science"]').check();
  await page.locator("#nasaStatus").selectOption("not-yet");
  await page.locator('input[name="consent"]').check();
  await page.getByRole("button", { name: /record local registration/i }).click();

  await expect(page.getByRole("heading", { name: /your jordan registration is recorded/i })).toBeVisible();
  await expect(page.getByText(/does not verify or replace your registration/i)).toBeVisible();
  await expect(page.locator("h1")).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await expect(page.getByRole("link", { name: /continue to official website/i })).toHaveAttribute(
    "href",
    "https://www.spaceappschallenge.org/2026/local-events/amman/"
  );
  await expect(page.locator("#success-title")).toBeFocused();
  const projectName = test.info().project.name;
  await page.setViewportSize(projectName === "mobile" ? { width: 390, height: 844 } : { width: 1440, height: 900 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const accessibility = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(accessibility.violations.filter((violation) => ["serious", "critical"].includes(violation.impact || ""))).toEqual([]);
  await page.locator(".registration-success").evaluate((element) => {
    window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - 100, behavior: "instant" });
  });
  await page.screenshot({ path: `output/playwright/overhaul/final/${projectName}/register-success.png` });
});

test("reduced motion leaves revealed content visible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".reveal").first()).toHaveCSS("opacity", "1");
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
});

for (const route of ["/", "/register", "/2025", "/privacy"]) {
  test(`${route} has no serious accessibility violations`, async ({ page }) => {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const serious = results.violations.filter((violation) => ["serious", "critical"].includes(violation.impact || ""));
    const summary = serious.map((violation) => ({
      id: violation.id,
      nodes: violation.nodes.map((node) => ({ target: node.target, message: node.failureSummary }))
    }));
    expect(summary).toEqual([]);
  });
}
