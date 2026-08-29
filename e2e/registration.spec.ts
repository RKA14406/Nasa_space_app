import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type Route } from "@playwright/test";
import { sitePath } from "./site-path";

/**
 * The eight-step form, driven end to end against a mocked backend.
 *
 * The backend is not deployed yet, so every response here is intercepted. That
 * is not a weaker test: it is the only way to exercise all eight outcomes,
 * including the ones a real server produces rarely (capacity, rate limiting)
 * or never on demand (a network failure).
 */

const API = "**/api/register";

async function mock(page: Page, handler: (route: Route) => Promise<void> | void) {
  await page.route(API, handler);
}

function json(status: number, body: unknown, headers: Record<string, string> = {}) {
  return (route: Route) =>
    route.fulfill({ status, contentType: "application/json", headers, body: JSON.stringify(body) });
}

const success = {
  ok: true,
  data: { id: "reg_e2e_1", localEvent: "amman", createdAt: "2026-08-29T10:00:00.000Z" }
};

/** Fills steps 1–7 and stops on the consent step. */
async function fillToConsent(page: Page, options: { skipLocation?: boolean } = {}) {
  await page.getByLabel("Full Name").fill("Layla Haddad");
  await page.getByLabel("Email Address").fill("layla.haddad@example.com");
  await page.getByLabel("Phone Number").fill("+962790000000");
  await page.getByLabel("City", { exact: true }).fill("Amman");
  await page.getByLabel("University / School / Organization").fill("University of Jordan");
  await page.getByLabel("Current Position / Occupation").fill("Student");
  await page.getByRole("button", { name: "Continue" }).click();

  if (!options.skipLocation) {
    await page.getByRole("radio", { name: "AMMAN" }).check();
  }
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByRole("group", { name: /participated in NASA Space Apps/ }).getByRole("radio", { name: "No" }).check();
  await page.getByRole("group", { name: /first hackathon/ }).getByRole("radio", { name: "Yes" }).check();
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByRole("checkbox", { name: "Programming / Development" }).check();
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByRole("group", { name: /already have a team/ }).getByRole("radio", { name: "No" }).check();
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByRole("button", { name: "Continue" }).click(); // experience is optional

  await page.getByLabel(/Why do you want to participate/).fill(
    "I want to use NASA's open data on water scarcity in Jordan and learn from people outside my own field."
  );
  await page.getByRole("button", { name: "Continue" }).click();
}

async function consentAndSubmit(page: Page) {
  await page.getByRole("checkbox", { name: /Terms & Conditions/ }).check();
  await page.getByRole("checkbox", { name: /Privacy Policy/ }).check();
  await page.getByRole("button", { name: "Submit registration" }).click();
}

test("a complete registration reaches the confirmation with the chosen city", async ({ page }) => {
  const posted: unknown[] = [];
  await mock(page, async (route) => {
    posted.push(JSON.parse(route.request().postData() || "{}"));
    await json(201, success)(route);
  });

  await page.goto(sitePath("/register/"));
  await fillToConsent(page);
  await consentAndSubmit(page);

  await expect(page).toHaveURL(/\/register\/confirmation\/\?location=amman$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("REGISTRATION RECEIVED");
  await expect(page.getByText("Selected Location:")).toBeVisible();
  await expect(page.getByText("Amman", { exact: true })).toBeVisible();

  const body = posted[0] as Record<string, unknown>;
  // The three fields with no UI must still be on the wire.
  expect(body.ageGroup).toBe("adult");
  expect(body.guardianAcknowledged).toBe(false);
  expect(body.nasaStatus).toBe("unsure");
  expect(body.website).toBe("");
  // consentCommunication was never ticked and must not have blocked the submit.
  expect(body.consentCommunication).toBe(false);
});

test("the confirmation carries the mandatory official-registration message", async ({ page }) => {
  await page.goto(sitePath("/register/confirmation/?location=aqaba"));
  const notice = page.locator(".official-notice");
  await expect(notice).toBeVisible();
  await expect(notice).toContainText("not your NASA Space Apps registration");
  await expect(notice).toContainText("must also register on the official");

  // It must be above the fold on a phone, not buried under the confirmation.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(sitePath("/register/confirmation/?location=aqaba"));
  const box = await notice.boundingBox();
  expect(box!.y).toBeLessThan(844);

  const link = notice.getByRole("link", { name: /official NASA Space Apps platform/ });
  await expect(link).toHaveAttribute("href", "https://www.spaceappschallenge.org/2026/");
  await expect(link).toHaveAttribute("rel", "noreferrer");
});

test("the location card pre-selects the city, and it stays changeable", async ({ page }) => {
  await page.goto(sitePath("/locations/"));
  await page.getByRole("link", { name: /Register — AQABA/ }).click();
  await expect(page).toHaveURL(/\/register\/\?location=aqaba$/);
  await page.getByRole("button", { name: "Continue" }).click(); // step 1 will fail

  // The choice is pre-filled but still shown: a choice made on another page and
  // never displayed again is not the explicit choice the client asked for.
  await page.getByLabel("Full Name").fill("Layla Haddad");
  await page.getByLabel("Email Address").fill("layla@example.com");
  await page.getByLabel("Phone Number").fill("+962790000000");
  await page.getByLabel("City", { exact: true }).fill("Aqaba");
  await page.getByLabel("University / School / Organization").fill("University of Jordan");
  await page.getByLabel("Current Position / Occupation").fill("Student");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("radio", { name: "AQABA" })).toBeChecked();
});

test("going back keeps every answer", async ({ page }) => {
  await page.goto(sitePath("/register/"));
  await page.getByLabel("Full Name").fill("Layla Haddad");
  await page.getByLabel("Email Address").fill("layla@example.com");
  await page.getByLabel("Phone Number").fill("+962790000000");
  await page.getByLabel("City", { exact: true }).fill("Amman");
  await page.getByLabel("University / School / Organization").fill("University of Jordan");
  await page.getByLabel("Current Position / Occupation").fill("Student");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("radio", { name: "AMMAN" }).check();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByLabel("Full Name")).toHaveValue("Layla Haddad");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("radio", { name: "AMMAN" })).toBeChecked();
});

test("a step will not advance while it has an error, and focus lands on it", async ({ page }) => {
  await page.goto(sitePath("/register/"));
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Step 1 of 8 — Personal information")).toBeVisible();
  await expect(page.getByLabel("Full Name")).toBeFocused();
  await expect(page.getByText("Enter your full name, between 2 and 120 characters.")).toBeVisible();
});

test("deselecting 'Other' clears the text it required", async ({ page }) => {
  await page.goto(sitePath("/register/"));
  await fillToConsent(page);
  await page.getByRole("button", { name: "Back" }).click(); // motivation
  await page.getByRole("button", { name: "Back" }).click(); // experience
  await page.getByRole("button", { name: "Back" }).click(); // team
  await page.getByRole("button", { name: "Back" }).click(); // skills

  await page.getByRole("checkbox", { name: "Other", exact: true }).check();
  await page.getByLabel("Other — which skill?").fill("Astrophotography");
  await page.getByRole("checkbox", { name: "Other", exact: true }).uncheck();
  await expect(page.getByLabel("Other — which skill?")).toBeHidden();

  // Re-checking must show it EMPTY. If the old value survived, it would be sent
  // and the backend would reject it on a field the participant cannot see.
  await page.getByRole("checkbox", { name: "Other", exact: true }).check();
  await expect(page.getByLabel("Other — which skill?")).toHaveValue("");
});

test("the motivation counter counts down to the 50-character minimum", async ({ page }) => {
  await page.goto(sitePath("/register/"));
  await fillToConsent(page);
  await page.getByRole("button", { name: "Back" }).click();
  const field = page.getByLabel(/Why do you want to participate/);
  await field.fill("Too short.");
  await expect(page.getByText("40 more characters needed")).toBeVisible();
  await field.fill("x".repeat(60));
  await expect(page.getByText("60 of 2000 characters")).toBeVisible();
});

test("submitting is blocked without terms and privacy, but not without communications", async ({ page }) => {
  await mock(page, json(201, success));
  await page.goto(sitePath("/register/"));
  await fillToConsent(page);

  await page.getByRole("button", { name: "Submit registration" }).click();
  await expect(page.getByText("You need to accept the Terms & Conditions to register.")).toBeVisible();

  await page.getByRole("checkbox", { name: /Terms & Conditions/ }).check();
  await page.getByRole("button", { name: "Submit registration" }).click();
  await expect(page.getByText("You need to accept the Privacy Policy to register.")).toBeVisible();

  // Communications stays unchecked for the whole test and never blocks.
  await page.getByRole("checkbox", { name: /Privacy Policy/ }).check();
  await page.getByRole("button", { name: "Submit registration" }).click();
  await expect(page).toHaveURL(/confirmation/);
});

test.describe("every failure says something different and useful", () => {
  test("400 shows the server's field error on its own step", async ({ page }) => {
    await mock(page, json(400, {
      ok: false,
      error: { code: "VALIDATION_ERROR", message: "Invalid", fields: { email: ["That email address is not accepted."] } }
    }));
    await page.goto(sitePath("/register/"));
    await fillToConsent(page);
    await consentAndSubmit(page);

    // Jumped back to step 1, where the email field lives.
    await expect(page.getByText("Step 1 of 8 — Personal information")).toBeVisible();
    await expect(page.getByText("That email address is not accepted.")).toBeVisible();
    await expect(page.getByLabel("Email Address")).toBeFocused();
  });

  test("409 duplicate offers the contact address", async ({ page }) => {
    await mock(page, json(409, { ok: false, error: { code: "DUPLICATE_REGISTRATION", message: "dup" } }));
    await page.goto(sitePath("/register/"));
    await fillToConsent(page);
    await consentAndSubmit(page);
    await expect(page.locator(".form-status__message")).toContainText("already registered");
    await expect(page.locator(".form-status__message")).toContainText("contact@menaorg.com");
  });

  test("409 capacity suggests the other city", async ({ page }) => {
    await mock(page, json(409, { ok: false, error: { code: "CAPACITY_FULL", message: "full" } }));
    await page.goto(sitePath("/register/"));
    await fillToConsent(page);
    await consentAndSubmit(page);
    await expect(page.locator(".form-status__message")).toContainText("Aqaba");
  });

  test("429 counts down and disables the button", async ({ page }) => {
    // Access-Control-Expose-Headers is REQUIRED, not decoration. Retry-After is
    // not a CORS-safelisted response header, so without it the browser hides
    // the value from this cross-origin fetch and every rate limit silently
    // falls back to 60 seconds. The backend does not send it yet -- see
    // CONTENT_SPEC §7.d and the phase 5 tasks.
    await mock(page, json(429, { ok: false, error: { code: "RATE_LIMITED", message: "slow down" } }, {
      "Retry-After": "3",
      "Access-Control-Expose-Headers": "Retry-After"
    }));
    await page.goto(sitePath("/register/"));
    await fillToConsent(page);
    await consentAndSubmit(page);
    const button = page.getByRole("button", { name: /Try again in/ });
    await expect(button).toBeDisabled();
    await expect(page.locator(".form-status__message")).toContainText("3 seconds");
    // It must recover on its own rather than stranding the participant.
    await expect(page.getByRole("button", { name: "Submit registration" })).toBeEnabled({ timeout: 10_000 });
  });

  test("429 falls back to 60s when the server does not expose Retry-After", async ({ page }) => {
    // The other half of P5-D, in a real browser. The response below sets a
    // correct Retry-After and omits Access-Control-Expose-Headers, which is
    // exactly what the backend did before the fix -- the browser hides the
    // value, headers.get returns null, and the participant is told 60 seconds.
    // This is the behaviour to keep for genuinely unreadable headers, not a bug
    // to remove once the backend is fixed.
    await mock(page, json(429, { ok: false, error: { code: "RATE_LIMITED", message: "slow down" } }, {
      "Retry-After": "3"
    }));
    await page.goto(sitePath("/register/"));
    await fillToConsent(page);
    await consentAndSubmit(page);
    await expect(page.locator(".form-status__message")).toContainText("60 seconds");
    await expect(page.getByRole("button", { name: /Try again in/ })).toBeDisabled();
  });

  test("503 says registration is not open", async ({ page }) => {
    await mock(page, json(503, { ok: false, error: { code: "REGISTRATION_CLOSED", message: "closed" } }));
    await page.goto(sitePath("/register/"));
    await fillToConsent(page);
    await consentAndSubmit(page);
    await expect(page.locator(".form-status__message")).toContainText("not open at the moment");
  });

  test("500 shows the requestId so it can be quoted", async ({ page }) => {
    await mock(page, json(500, { ok: false, error: { code: "INTERNAL_ERROR", message: "boom", requestId: "req_xyz789" } }));
    await page.goto(sitePath("/register/"));
    await fillToConsent(page);
    await consentAndSubmit(page);
    await expect(page.locator(".form-status__message")).toContainText("req_xyz789");
  });

  test("a network failure never leaves a silent spinner", async ({ page }) => {
    await mock(page, (route) => route.abort("failed"));
    await page.goto(sitePath("/register/"));
    await fillToConsent(page);
    await consentAndSubmit(page);
    await expect(page.locator(".form-status__message")).toContainText("could not reach");
    await expect(page.locator(".form-status__message")).toContainText("contact@menaorg.com");
    await expect(page.getByRole("button", { name: "Submit registration" })).toBeEnabled();
  });
});

test("the request is cookie-less and carries no credentials", async ({ page }) => {
  let sawCookie = false;
  await mock(page, async (route) => {
    sawCookie = Boolean(route.request().headers().cookie);
    await json(201, success)(route);
  });
  await page.goto(sitePath("/register/"));
  await fillToConsent(page);
  await consentAndSubmit(page);
  // credentials: "include" would fail CORS against the real backend, which
  // never sends Access-Control-Allow-Credentials.
  expect(sawCookie).toBe(false);
});

test("the honeypot is hidden from sighted users and from assistive technology", async ({ page }) => {
  await page.goto(sitePath("/register/"));
  const honeypot = page.locator('input[name="website"]');
  // Off-screen rather than display:none, so a bot that ignores CSS still fills
  // it in. Playwright counts an off-screen element as "visible", so the check
  // is its position: no sighted user can reach -10000px.
  const box = await honeypot.boundingBox();
  expect(box!.x).toBeLessThan(0);
  await expect(honeypot).toHaveAttribute("tabindex", "-1");
  await expect(honeypot).toHaveAttribute("autocomplete", "off");
  await expect(page.locator(".sr-honeypot")).toHaveAttribute("aria-hidden", "true");
  // It must not be reachable by keyboard, or a screen-reader user would fill it
  // in and be silently rejected as a bot.
  await expect(page.getByRole("textbox", { name: "Leave this field empty" })).toHaveCount(0);
});

for (const route of ["/register/", "/register/confirmation/?location=amman"]) {
  test(`${route} has no serious accessibility violations`, async ({ page }) => {
    // Scan the settled page. The Reveal animation fades content in from 0.25
    // opacity, and axe measures whatever is composited at that instant -- on
    // the slower mobile profile it caught .location-card__role mid-fade at
    // 4.44:1 against 5.3:1 settled. Transient animation states are not a WCAG
    // contrast failure; the resting state is what must pass, so reduced motion
    // is emulated to test it.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(sitePath(route));
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const serious = results.violations.filter((violation) => ["serious", "critical"].includes(violation.impact || ""));
    expect(serious.map((violation) => ({
      id: violation.id,
      nodes: violation.nodes.map((node) => ({ target: node.target, message: node.failureSummary }))
    }))).toEqual([]);
  });
}
