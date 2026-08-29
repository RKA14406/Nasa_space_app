import { describe, expect, it } from "vitest";
import { contentSecurityPolicy } from "@/lib/csp";
import { apiBaseUrl } from "@/lib/registration-client";

/** Parse the policy into directive -> sources. */
function directives(): Record<string, string[]> {
  return Object.fromEntries(
    contentSecurityPolicy()
      .split(";")
      .map(part => part.trim().split(/\s+/))
      .map(([name, ...sources]) => [name, sources])
  );
}

describe("the CSP", () => {
  it("allows the backend the form actually posts to", () => {
    // The whole point of deriving it from the same value: a CSP that blocks our
    // own API fails silently, and the page shows a network error identical to
    // the backend being down.
    const connect = directives()["connect-src"];
    expect(connect).toContain("'self'");
    if (apiBaseUrl) expect(connect).toContain(apiBaseUrl);
  });

  it("cannot drift from the fetch target", () => {
    // Both read the same env var. If someone hardcodes one of them, this fails.
    const connect = directives()["connect-src"].filter(source => source.startsWith("http"));
    expect(connect).toEqual(apiBaseUrl ? [apiBaseUrl] : []);
  });

  it("locks down the directives that do work in a meta tag", () => {
    const d = directives();
    expect(d["default-src"]).toEqual(["'self'"]);
    expect(d["object-src"]).toEqual(["'none'"]);
    expect(d["base-uri"]).toEqual(["'self'"]);
    expect(d["form-action"]).toEqual(["'self'"]);
    expect(d["frame-src"]).toEqual(["'none'"]);
  });

  it("claims no directive that a meta tag silently ignores", () => {
    // frame-ancestors and report-to are header-only. Listing them would read as
    // clickjacking protection the site does not actually have.
    const policy = contentSecurityPolicy();
    expect(policy).not.toContain("frame-ancestors");
    expect(policy).not.toContain("report-to");
    expect(policy).not.toContain("report-uri");
  });

  it("never allows a wildcard host", () => {
    for (const sources of Object.values(directives())) {
      expect(sources).not.toContain("*");
      expect(sources.some(source => source.includes("*"))).toBe(false);
    }
  });
});
