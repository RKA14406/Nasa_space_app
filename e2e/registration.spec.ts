import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { sitePath } from "./site-path";

const API = "**/api/v2/register";
const success = { ok: true, data: { id: "3c1d24ce-904c-4c3f-b841-40a6d1dd5ef1", localEvent: "amman", createdAt: "2026-09-16T10:00:00Z" } };

async function fillToDeclarations(page: Page, minor = false) {
  await expect(page.getByLabel("Team lead contact email")).toHaveCount(0);
  await page.getByRole("checkbox", { name: /our team has registered/ }).check();
  await page.getByRole("radio", { name: "AMMAN" }).check();
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByLabel("Team name").fill("Antares");
  for (let i = 0; i < 4; i++) {
    await page.locator(`[name="member-${i}-name"]`).fill(`Member ${i + 1}`);
    await page.locator(`[name="member-${i}-email"]`).fill(i === 0 ? "lead@example.com" : `member${i}@example.com`);
    await page.locator(`[name="member-${i}-phone"]`).fill(`+96279000000${i}`);
  }
  await page.getByRole("checkbox", { name: /each team member has agreed/ }).check();
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByRole("group", { name: "Are you affiliated with an organization?" }).getByRole("radio", { name: "No" }).check();
  await page.getByRole("group", { name: "Are you registering from a school?" }).getByRole("radio", { name: "No" }).check();
  for (let i = 0; i < 4; i++) {
    await page.getByRole("group", { name: `${i === 0 ? "Member 1" : `Member ${i + 1}`} is under 18` })
      .getByRole("radio", { name: minor && i === 0 ? "Yes" : "No" }).check();
  }
  if (minor) {
    await page.locator('[name="adultShepherdName"]').fill("Member 4");
    await page.locator('[name="adultShepherdEmail"]').fill("member3@example.com");
    await page.locator('[name="adultShepherdPhone"]').fill("+962790000003");
    await page.getByRole("checkbox", { name: /signed guardian consent/ }).check();
  }
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByText("Member 1 is the team lead. Their contact details were entered with the team roster.")).toBeVisible();
  await expect(page.locator('[name="leadFullName"], [name="leadEmail"], [name="leadPhone"]')).toHaveCount(0);
  for (const [label, value] of [
    ["Nationality", "Jordanian"], ["City of residence", "Amman"],
    ["University / school / workplace", "University of Jordan"],
    ["Field of study or academic background", "Engineering"], ["Occupation", "Student"]
  ]) await page.getByLabel(label, { exact: true }).fill(value);
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByRole("group", { name: /participated in NASA Space Apps in 2025 or 2024/ }).getByRole("radio", { name: "No" }).check();
  await page.getByRole("button", { name: "Continue" }).click();
}

test("team lead submits four members through the versioned API", async ({ page }) => {
  let posted: Record<string, unknown> | null = null;
  await page.route(API, async route => {
    posted = JSON.parse(route.request().postData() || "{}");
    await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify(success) });
  });
  await page.goto(sitePath("/register/"));
  await fillToDeclarations(page);
  await page.getByRole("checkbox", { name: /NASA Space Apps participant rules/ }).check();
  await page.getByRole("group", { name: /photographed or filmed/ }).getByRole("radio", { name: "No" }).check();
  await page.getByRole("checkbox", { name: /Privacy Policy/ }).check();
  await page.getByRole("button", { name: "Submit team registration" }).click();
  await expect(page).toHaveURL(/\/register\/confirmation\/\?location=amman$/);
  expect(posted).toMatchObject({ teamName: "Antares", localEvent: "amman", memberPermission: true,
    mediaConsent: false, contactEmail: "lead@example.com", leadFullName: "Member 1",
    leadEmail: "lead@example.com", leadPhone: "+962790000000" });
  expect((posted!.members as unknown[])).toHaveLength(4);
});

test("under-18 members require an adult team shepherd and guardian consent", async ({ page }) => {
  await page.goto(sitePath("/register/"));
  await fillToDeclarations(page, true);
  await page.getByRole("button", { name: "Back" }).click();
  await page.getByRole("button", { name: "Back" }).click();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByText("Adult shepherd", { exact: true })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: /signed guardian consent/ })).toBeChecked();
});

test("location from event card is visible and changeable", async ({ page }) => {
  await page.goto(sitePath("/register/?location=aqaba"));
  await expect(page.getByRole("radio", { name: "AQABA" })).toBeChecked();
  await page.getByRole("radio", { name: "AMMAN", exact: true }).check();
  await expect(page.getByRole("radio", { name: "AMMAN", exact: true })).toBeChecked();
});

for (const width of [390, 768, 1440]) {
  test(`team form has no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(sitePath("/register/"));
    const sizes = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, view: innerWidth }));
    expect(sizes.scroll).toBeLessThanOrEqual(sizes.view + 1);
  });
}

test("team form has no serious accessibility violations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(sitePath("/register/"));
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(results.violations.filter(item => ["serious", "critical"].includes(item.impact || "")).map(item => item.id)).toEqual([]);
});
