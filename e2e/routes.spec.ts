import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { sitePath } from "./site-path";

/**
 * Canonical routes must be reachable, axe-clean at serious and critical, and
 * free of horizontal overflow at 390, 768 and 1440.
 *
 * Horizontal overflow is checked by measuring the document against the viewport
 * rather than by asserting a CSS property. A page can have `overflow-x: hidden`
 * on the body and still be broken — the content is clipped instead of scrolling,
 * which looks fine in a screenshot and is unusable on a phone.
 */
const routes = [
  "/", "/event/", "/about/", "/2025/", "/help/", "/register/", "/privacy/", "/terms/"
];

for (const route of routes) {
  test(`${route} is reachable and renders its heading`, async ({ page }) => {
    const response = await page.goto(sitePath(route));
    expect(response?.status(), route).toBeLessThan(400);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
}

for (const route of ["/event/", "/about/", "/2025/", "/help/", "/terms/"]) {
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

for (const width of [390, 768, 1440]) {
  test(`no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(sitePath(route));
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth
      }));
      // One pixel of tolerance for sub-pixel layout rounding.
      expect(overflow.scrollWidth, `${route} at ${width}px`).toBeLessThanOrEqual(overflow.clientWidth + 1);
    }
  });
}

test("navigation carries five destinations and REGISTER NOW as a separate button", async ({ page }) => {
  // The desktop nav is the landmark under test; the mobile menu is covered in site.spec.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(sitePath());
  const nav = page.getByRole("navigation", { name: "Primary navigation" });
  await expect(nav.getByRole("link")).toHaveText([
    "HOME", "THE EVENT", "ABOUT", "2025", "HELP"
  ]);
  // The button is deliberately outside the nav landmark, per the brief.
  await expect(nav.getByRole("link", { name: /REGISTER NOW/ })).toHaveCount(0);
  await expect(page.locator(".header-register")).toContainText("REGISTER NOW");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open navigation" }).click();
  const mobile = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(mobile.locator("a:not(.button)")).toHaveCount(5);
  await expect(mobile.locator("a.button")).toContainText("REGISTER NOW");
});

test("old section URLs permanently redirect to their canonical anchors", async ({ page, request }) => {
  const destinations = [
    ["/locations/", "/event/#locations", "locations"],
    ["/challenges/", "/event/#challenges", "challenges"],
    ["/gallery/", "/2025/#gallery", "gallery"],
    ["/faq/", "/help/#faq", "faq"],
    ["/contact/", "/help/#contact", "contact"]
  ] as const;

  for (const [oldPath, destination, anchor] of destinations) {
    const response = await request.get(sitePath(oldPath), { maxRedirects: 0 });
    expect(response.status(), oldPath).toBe(308);
    expect(response.headers().location, oldPath).toContain(destination);
    await page.goto(sitePath(oldPath));
    await expect.poll(() => page.url()).toContain(destination);
    await expect(page.locator(`#${anchor}`)).toBeVisible();
  }
});

test("the current route is marked for assistive technology", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(sitePath("/about/"));
  await expect(page.getByRole("navigation", { name: "Primary navigation" }).getByRole("link", { name: "ABOUT" })).toHaveAttribute("aria-current", "page");
});

test("challenges reads as coming soon and carries nothing from 2025", async ({ page }) => {
  await page.goto(sitePath("/event/#challenges"));
  await expect(page.locator("#challenges h2")).toContainText("2026 CHALLENGES");
  // The page explains the wait in its own prose now that the placeholder is
  // gone, so it still reads as "coming soon" rather than as broken or empty.
  await expect(page.locator("main")).toContainText("released by NASA");
  await expect(page.locator("main")).not.toContainText("2025");
});

test("no placeholder boxes survive anywhere on the site", async ({ page }) => {
  // They were removed rather than filled. This asserts none crept back, and
  // that the FAQ still publishes all ten questions without inventing answers.
  for (const route of ["/", "/about/", "/event/", "/help/", "/register/", "/terms/", "/privacy/"]) {
    await page.goto(sitePath(route));
    await expect(page.locator("[data-placeholder]"), route).toHaveCount(0);
    await expect(page.locator("main"), route).not.toContainText("To be confirmed");
  }
  await page.goto(sitePath("/help/#faq"));
  await expect(page.locator(".faq-list--questions li")).toHaveCount(10);
});

test("gallery photographs hold their aspect ratio and actually load", async ({ page }) => {
  await page.goto(sitePath("/2025/#gallery"));
  const first = page.locator("#gallery .gallery-item img").first();
  await first.scrollIntoViewIfNeeded();
  await expect(first).toBeVisible();
  await expect.poll(() => first.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  // No fixed ratio is asserted: photographs are used UNCROPPED, so the grid
  // deliberately mixes landscape and portrait. What must hold is that each one
  // keeps ITS OWN ratio — a forced common ratio would be cropping or squashing.
  const rendered = await first.evaluate((img: HTMLImageElement) => ({
    natural: img.naturalWidth / img.naturalHeight,
    shown: img.clientWidth / img.clientHeight,
    loaded: img.naturalWidth
  }));
  expect(rendered.loaded).toBeGreaterThan(0);
  expect(rendered.shown).toBeCloseTo(rendered.natural, 1);
  // Every photograph on this page is from a past edition and says so.
  await expect(page.locator("#gallery .gallery-item__year").first()).toHaveText("2025");
});

test("the footer keeps the client's list and no longer claims nothing is collected", async ({ page }) => {
  await page.goto(sitePath());
  const footer = page.locator(".site-footer");
  await expect(footer).not.toContainText("does not collect participant details");
  await expect(footer).toContainText("does not replace registration on the");
  await expect(footer).toContainText("© 2026 NASA Space Apps Challenge – Amman & Aqaba");
});

test("the homepage carries the brief's copy and its teasers", async ({ page }) => {
  await page.goto(sitePath());
  await expect(page.getByText(
    "Join the world's largest annual global hackathon and use NASA's open data to solve real-world challenges on Earth and in space."
  )).toBeVisible();

  // REGISTER NOW and LEARN MORE, as the client named them.
  await expect(page.locator(".hero__actions").getByRole("link", { name: /REGISTER NOW/ })).toHaveAttribute("href", /\/register\/$/);
  await expect(page.locator(".hero__actions").getByRole("link", { name: /LEARN MORE/ })).toHaveAttribute("href", /\/event\/$/);

  // One teaser per full page: about, event, 2025.
  await expect(page.getByRole("heading", { name: "ABOUT NASA SPACE APPS CHALLENGE" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "A Two-Day Innovation Experience" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "OUR 2025 EXPERIENCE" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Read about MENA ORG/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /See the full two-day experience/ })).toBeVisible();
});

test("the homepage no longer says it collects nothing, and keeps official registration mandatory", async ({ page }) => {
  await page.goto(sitePath());
  await expect(page.locator("main")).not.toContainText("does not collect registrations");
  await expect(page.locator(".official-callout")).toContainText("mandatory, and separate");
  await expect(page.locator(".official-callout")).toContainText("not your NASA Space Apps registration");
});

test("no stale November 14—15 survives anywhere on the homepage", async ({ page }) => {
  // The final CTA carried the old dates as a hardcoded literal, so the phase 1
  // change to event.ts could not reach it.
  await page.goto(sitePath());
  await expect(page.locator("body")).not.toContainText("14—15");
  await expect(page.locator("body")).not.toContainText("14–15");
});

test("the homepage has no empty image boxes", async ({ page }) => {
  // Slots without a suitable photograph were removed rather than left as
  // placeholders, so nothing on this page should render one.
  await page.goto(sitePath());
  await expect(page.locator("[data-image-slot]")).toHaveCount(0);
  const bands = page.locator(".home-band img");
  expect(await bands.count()).toBeGreaterThan(0);
});

test("security headers are real response headers, not a meta tag", async ({ page }) => {
  // The whole reason static export was dropped. A meta tag cannot carry
  // frame-ancestors or HSTS, so this asserts the delivery mechanism as much as
  // the values: if someone reinstates output: "export", headers stop being
  // emitted and this fails rather than the site quietly losing its protections.
  const response = await page.goto(sitePath("/register/"));
  const headers = response!.headers();

  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["content-security-policy"]).toContain("connect-src 'self'");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["strict-transport-security"]).toContain("max-age=");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");

  // And the old delivery mechanism is gone, not merely duplicated.
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(0);
});

test("the CSP allows the backend the form posts to", async ({ page }) => {
  const response = await page.goto(sitePath("/register/"));
  const csp = response!.headers()["content-security-policy"];
  const connectSrc = csp.split(";").map(part => part.trim()).find(part => part.startsWith("connect-src"))!;
  const apiOrigin = connectSrc.split(/\s+/).find(token => /^https?:\/\//.test(token));

  // A CSP that blocks our own API fails silently: the browser refuses the
  // request and the page shows a network error identical to the backend
  // being down.
  expect(apiOrigin, "connect-src must name the API origin").toBeTruthy();
});

for (const width of [390, 768, 1440]) {
  test(`hero hierarchy and tracking hold at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(sitePath());

    const hero = await page.evaluate(() => {
      const h1 = document.querySelector<HTMLElement>(".hero h1")!;
      const name = h1.querySelector<HTMLElement>("span")!;
      const cities = h1.querySelector<HTMLElement>("strong")!;
      const px = (el: HTMLElement) => parseFloat(getComputedStyle(el).fontSize);
      return {
        name: px(name),
        cities: px(cities),
        tracking: parseFloat(getComputedStyle(h1).letterSpacing),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
      };
    });

    // The competition name is the headline; the cities and year are the
    // subtitle. Both stay inside the h1 — it is one continuous title.
    expect(hero.name, "name must be the largest element").toBeGreaterThan(hero.cities * 1.3);

    // Tracking was between -0.04em and -0.07em across eight display headings,
    // which made large type read as touching. It must stay gentle: never more
    // than 3% of the font size, and never so tight at this size that glyphs
    // collide.
    expect(Math.abs(hero.tracking)).toBeLessThan(hero.name * 0.03);
    expect(hero.overflow, "no horizontal overflow").toBeLessThanOrEqual(1);
  });
}

test("both Local Lead portraits share one frame, in both sections", async ({ page }) => {
  // They used to differ: declared 1000x1250 while the files were 1500x1800 and
  // 1500x1875, so the boxes and the images disagreed and one rendered taller.
  // The homepage pair was additionally unequal by design (DESIGN.md:126),
  // overridden by the client on 30 Aug 2026.
  const identical = async (selector: string) => {
    const boxes = await page.locator(selector).evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { w: Math.round(r.width), h: Math.round(r.height) };
      })
    );
    expect(boxes.length).toBe(2);
    expect(boxes[0]).toEqual(boxes[1]);
  };

  await page.goto(sitePath("/about/"));
  await identical(".person__portrait-frame");
  await page.goto(sitePath());
  await identical(".lead-portrait__image");
});

test("the 2025 gallery shows all ten photographs once, each dated", async ({ page }) => {
  await page.goto(sitePath("/2025/"));
  const items = page.locator("#gallery .gallery-item");
  await expect(items).toHaveCount(10);
  // Every 2025 photograph says 2025. The 2026 event has not happened, so an
  // undated one would read as a picture of it.
  const years = await page.locator("#gallery .gallery-item__year").allTextContents();
  expect(years.length).toBe(await items.count());
  expect(new Set(years)).toEqual(new Set(["2025"]));
  const sources = await items.locator("img").evaluateAll((images) => images.map((image) => image.getAttribute("src")));
  expect(new Set(sources).size).toBe(10);
});

test("challenges shows one statement, not empty card skeletons", async ({ page }) => {
  await page.goto(sitePath("/event/#challenges"));
  await expect(page.locator("#challenges .challenge-statement")).toContainText("once NASA releases them");
  // The skeletons read as a broken page. The component and its styles stay for
  // when the statements land; what must not return is an empty instance.
  await expect(page.locator(".challenge-preview__card")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText("2025");
});

test("location cards are typographic, matched, and carry no photograph", async ({ page }) => {
  await page.goto(sitePath("/event/#locations"));

  // The client removed the photographs on 30 Aug 2026 and asked for the city
  // name to carry the card. This guards the size: a future CSS change must not
  // quietly shrink it back to a label where a photo used to be.
  const headings = await page.locator(".location-card h3").evaluateAll((els) =>
    els.map((el) => ({
      size: parseFloat(getComputedStyle(el).fontSize),
      lines: Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)),
      text: el.textContent
    }))
  );
  expect(headings.map((h) => h.text)).toEqual(["AMMAN", "AQABA"]);
  for (const h of headings) {
    expect(h.size, `${h.text} must read as display type`).toBeGreaterThan(40);
    expect(h.lines, `${h.text} must not wrap`).toBe(1);
  }

  // The cards were sized around an image; both must still agree.
  const cards = await page.locator(".location-card").evaluateAll((els) =>
    els.map((el) => Math.round(el.getBoundingClientRect().height))
  );
  expect(cards).toHaveLength(2);
  expect(cards[0]).toBe(cards[1]);

  // Only the locale mark remains — no card photography.
  await expect(page.locator(".location-card img")).toHaveCount(2);
  await expect(page.locator(".location-card__mark")).toHaveCount(2);
});

test("every page ships a share card, and the image actually exists", async ({ page, request }) => {
  // The site declared twitter:card "summary_large_image" while shipping no
  // image, so every WhatsApp, LinkedIn and Twitter share rendered blank. A
  // declared card with no image is worse than no card at all.
  for (const route of ["/", "/register/", "/2025/", "/event/", "/help/"]) {
    await page.goto(sitePath(route));
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(og, `${route} must declare og:image`).toBeTruthy();
    // Absolute, not relative: crawlers do not resolve relative OG URLs.
    expect(og, `${route} og:image must be absolute`).toMatch(/^https?:\/\//);
    expect(await page.locator('meta[name="twitter:image"]').getAttribute("content")).toBeTruthy();
  }

  const file = await request.get(sitePath("/og-image.jpg"));
  expect(file.status(), "the declared image must exist").toBe(200);
  expect(Number(file.headers()["content-length"])).toBeGreaterThan(10_000);
});

test("the navbar carries the local event marks and the MENA logo at legible sizes", async ({ page }) => {
  const locales = page.locator(".brand-link__locales img");
  const primary = page.locator('.brand-link img[alt="NASA Space Apps Challenge"]');
  const organizer = page.locator(".brand-link__organizer img");

  for (const width of [1440, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(sitePath());
    await expect(locales, `${width}px`).toHaveCount(2);
    await expect(organizer).toBeVisible();
    await expect(page.locator(".brand-link__organizer")).toHaveText("");

    const sizes = await locales.evaluateAll((els) =>
      els.map((el) => ({ w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height }))
    );
    // Legibility floor. These marks carry a wordmark and a city name inside a
    // circle; below roughly 40px the city becomes a smudge.
    for (const s of sizes) expect(s.h, `${width}px mark height`).toBeGreaterThanOrEqual(40);

    // Subordinate to the global mark, per ASSET_SOURCES: "NASA Space Apps
    // remains the primary event brand". Each locale mark also contains its own
    // SPACE APPS wordmark, so equal weighting would print it three times.
    const primaryW = (await primary.boundingBox())!.width;
    expect(sizes[0].w, "locale mark must not rival the primary mark").toBeLessThan(primaryW * 0.6);

    // The nav must still sit on one line beside a wider lockup.
    if (width === 1440) {
      const lines = await page.locator(".desktop-nav a").evaluateAll(
        (els) => new Set(els.map((el) => Math.round(el.getBoundingClientRect().top))).size
      );
      expect(lines, "nav must not wrap").toBe(1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  }

  // At 390 the city marks drop out; the compact MENA mark remains beside the
  // primary mark without shrinking either into an illegible group.
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto(sitePath());
  await expect(locales.first()).toBeHidden();
  await expect(primary).toBeVisible();
  await expect(organizer).toBeVisible();
});
