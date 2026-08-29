import { afterEach, describe, expect, it, vi } from "vitest";
import { assetPath, siteHref, siteUrl } from "@/lib/site";

afterEach(() => vi.unstubAllEnvs());

describe("deployment URLs", () => {
  it("serves assets from the domain root, with no base path", () => {
    // Vercel serves from the root. Nothing sets NEXT_PUBLIC_BASE_PATH any more,
    // so assetPath is an identity function.
    expect(assetPath("/images/leads/kamal-dia.webp")).toBe("/images/leads/kamal-dia.webp");
  });

  it("still honours a base path if one is ever reintroduced", () => {
    // The call sites were kept precisely so a sub-path deployment needs one
    // change in site.ts rather than an audit of every image reference.
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/somewhere");
    expect(assetPath("/images/x.webp")).toBe("/somewhere/images/x.webp");
  });

  it("defaults to the Vercel origin, not localhost and not the old Pages URL", () => {
    expect(siteHref()).toBe("https://spaceapp-front.vercel.app/");
    expect(siteHref("/register/")).toBe("https://spaceapp-front.vercel.app/register/");
  });

  it("carries no trace of the GitHub Pages project path", () => {
    // The old basePath was the repo name. If it survives in the URL helpers,
    // canonicals and the sitemap point at a site that is being retired.
    expect(siteUrl).not.toContain("Nasa_space_app");
    expect(siteUrl).not.toContain("github.io");
  });
});
