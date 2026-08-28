import { afterEach, describe, expect, it, vi } from "vitest";
import { assetPath, siteHref } from "@/lib/site";

afterEach(() => vi.unstubAllEnvs());

describe("static deployment URLs", () => {
  it("prefixes assets for the GitHub project site", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/Nasa_space_app");
    expect(assetPath("/images/organizer/mena-logo-official.png")).toBe("/Nasa_space_app/images/organizer/mena-logo-official.png");
  });
  it("keeps root-hosted assets working", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "");
    expect(assetPath("/images/leads/kamal-dia.webp")).toBe("/images/leads/kamal-dia.webp");
  });
  it("defaults to the public Pages URL, not localhost", () => {
    expect(siteHref()).toBe("https://rka14406.github.io/Nasa_space_app/");
    expect(siteHref("/register/")).toBe("https://rka14406.github.io/Nasa_space_app/register/");
  });
});
