import { expect, test } from "@playwright/test";
import { sitePath } from "./site-path";

test("hero entrance completes and constellation moves without an orbit overlay", async ({ page, isMobile }) => {
  await page.goto(sitePath());
  await expect(page.locator(".hero")).toHaveAttribute("data-entered", "true");
  await expect(page.locator(".hero__orbital")).toHaveCount(0);
  const canvas = page.locator(".hero canvas");
  await expect(canvas).toHaveAttribute("data-state", "active");
  const nodes = Number(await canvas.getAttribute("data-nodes"));
  expect(nodes).toBeGreaterThanOrEqual(48);
  expect(nodes).toBeLessThanOrEqual(isMobile ? 64 : 155);
  const pixels = () => canvas.evaluate((element: HTMLCanvasElement) => {
    const data = element.getContext("2d")!.getImageData(0, 0, element.width, element.height).data;
    let checksum = 0;
    for (let index = 3; index < data.length; index += 92) checksum = (checksum * 31 + data[index]) >>> 0;
    return checksum;
  });
  const initialPixels = await pixels();
  await expect.poll(pixels).not.toBe(initialPixels);
});

test("CTA and Local Lead feedback supports keyboard focus and reduced motion", async ({ page }) => {
  await page.goto(sitePath());
  const primary = page.locator(".hero__actions .button--primary");
  await primary.focus();
  await expect(primary.locator("svg")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 4, 0)");
  const secondary = page.locator(".hero__actions .button--ghost");
  await secondary.focus();
  await expect(secondary.locator("svg")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 3)");
  const lead = page.locator(".lead-portrait").first();
  await lead.locator("a").focus();
  await expect(lead.locator("img")).toHaveCSS("transform", "matrix(1.018, 0, 0, 1.018, 0, 0)");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(lead.locator("img")).toHaveCSS("transform", "none");
  await primary.focus();
  await expect(primary.locator("svg")).toHaveCSS("transform", "none");
});
