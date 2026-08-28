import { expect, test, type Page } from "@playwright/test";
import Database from "better-sqlite3";

function currentFlightPath(page: Page) {
  const layout = (page.viewportSize()?.width || 1440) <= 900 ? "mobile" : "desktop";
  return page.locator(`[data-flight-map="${layout}"] .flight-path--progress`);
}

async function fillParticipant(page: Page, email: string) {
  await page.locator("#fullName").fill("Overhaul QA Participant");
  await page.locator("#email").fill(email);
  await page.locator("#participantProfile").selectOption("student");
  await page.locator("#teamStatus").selectOption("looking");
  await page.locator('input[name="skills"][value="science"]').check();
  await page.locator("#nasaStatus").selectOption("not-yet");
  await page.locator('input[name="consent"]').check();
}

test("motion can be paused, resumed and disabled by a live OS preference", async ({ page }) => {
  await page.goto("/");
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
  await page.goto("/");
  await expect(page.locator(".journey-flight")).toHaveAttribute("data-active", "0");
  const waypoint = page.getByRole("link", { name: "NOV 14—15: Space Apps weekend", exact: true });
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
  await page.goto("http://127.0.0.1:3000/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".journey-chapter")).toHaveCount(6);
  await expect(page.locator('.flight-map--desktop .flight-path--progress')).toHaveCSS("stroke-dashoffset", "0px");
  await expect(page.locator(".flight-mobile-nav a")).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator(".reveal").first()).toHaveCSS("opacity", "1");
  await expect(page.locator(".hero__actions a").first()).toHaveAttribute("href", "/register");
  await context.close();
});

test("server rejects invalid data and an unacknowledged minor", async ({ request }) => {
  const headers = { origin: "http://127.0.0.1:3000" };
  const invalid = await request.post("/api/register", { headers, data: { email: "not-an-email" } });
  expect(invalid.status()).toBe(400);
  expect((await invalid.json()).fieldErrors.email).toBeDefined();
  const minor = await request.post("/api/register", { headers, data: {
    fullName: "Validation QA", email: "guardian-validation@example.com", phone: "", localEvent: "aqaba",
    ageGroup: "minor", participantProfile: "student", skills: ["science"], teamStatus: "looking",
    nasaStatus: "not-yet", guardianAcknowledged: false, consent: true, website: ""
  } });
  expect(minor.status()).toBe(400);
  expect((await minor.json()).fieldErrors.guardianAcknowledged).toBeDefined();
});

test("guardian submission persists and Aqaba retains the correct NASA handoff", async ({ page }) => {
  const email = `overhaul-guardian-${test.info().project.name}-${Date.now()}@example.com`;
  await page.goto("/register");
  await fillParticipant(page, email);
  await page.locator('input[name="localEvent"][value="aqaba"]').check();
  await page.getByLabel("Under 18").check();
  await page.getByRole("button", { name: /record local registration/i }).click();
  await expect(page.locator("#guardianAcknowledged-error")).toBeVisible();
  await expect(page.locator(".error-summary")).toBeFocused();
  await page.locator('input[name="guardianAcknowledged"]').check();
  const responsePromise = page.waitForResponse((response) => response.url().endsWith("/api/register") && response.request().method() === "POST");
  await page.getByRole("button", { name: /record local registration/i }).click();
  const response = await responsePromise;
  expect(response.status()).toBe(201);
  const result = await response.json();
  expect(result.officialNasaRegistrationVerified).toBe(false);
  await expect(page.locator("#success-title")).toBeFocused();
  await expect(page.getByRole("link", { name: /continue to official website/i })).toHaveAttribute("href", "https://www.spaceappschallenge.org/2026/local-events/");
  if (!process.env.POSTGRES_URL) {
    const db = new Database(process.env.SQLITE_PATH || ".data/registrations.db", { readonly: true });
    try {
      expect(db.prepare("SELECT email, local_event, age_group, guardian_acknowledged, consent FROM registrations WHERE id = ?").get(result.registrationId)).toEqual({
        email, local_event: "aqaba", age_group: "minor", guardian_acknowledged: 1, consent: 1
      });
    } finally { db.close(); }
  }
});

test("loading and server-error feedback preserve the entered form", async ({ page }) => {
  await page.goto("/register");
  await fillParticipant(page, "overhaul-error@example.com");
  let release!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/api/register", async (route) => {
    await gate;
    await route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ message: "Registration could not be recorded. Please try again later." }) });
  });
  await page.getByRole("button", { name: /record local registration/i }).click();
  await expect(page.getByRole("button", { name: "Recording…" })).toBeDisabled();
  await expect(page.locator("form")).toHaveAttribute("aria-busy", "true");
  await page.screenshot({ path: `output/playwright/overhaul/final/${test.info().project.name}/register-loading.png` });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".spin")).toHaveCSS("animation-name", "none");
  release();
  await expect(page.locator(".error-summary")).toBeFocused();
  await expect(page.locator(".error-summary")).toContainText("Please try again later");
  await expect(page.locator("#email")).toHaveValue("overhaul-error@example.com");
  await page.screenshot({ path: `output/playwright/overhaul/final/${test.info().project.name}/register-server-error.png` });
});

test("direct routes render without hydration or runtime errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const route of ["/", "/register", "/2025", "/privacy"]) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("data-motion", /on|paused/);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
});
