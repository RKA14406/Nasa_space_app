import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * apiBaseUrl is read from process.env at module load, so each case has to load
 * the module fresh with the value it is testing.
 */
async function withApiBaseUrl<T>(
  value: string | undefined,
  run: (module: typeof import("@/lib/csp")) => T
): Promise<T> {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", value ?? "");
  const csp = await import("@/lib/csp");
  return run(csp);
}

/** Parse a policy into directive -> sources. */
function directives(policy: string): Record<string, string[]> {
  return Object.fromEntries(
    policy.split(";").map(part => part.trim().split(/\s+/)).map(([name, ...sources]) => [name, sources])
  );
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("the API origin is normalised", () => {
  it("strips a trailing slash", async () => {
    await withApiBaseUrl("https://api.example.org/", ({ apiOrigin }) => {
      expect(apiOrigin()).toBe("https://api.example.org");
    });
  });

  it("strips a path, which connect-src does not accept", async () => {
    // connect-src takes host-sources. A path is either ignored or makes the
    // directive meaningless, depending on the browser.
    await withApiBaseUrl("https://api.example.org/v1/registration", ({ apiOrigin }) => {
      expect(apiOrigin()).toBe("https://api.example.org");
    });
  });

  it("strips query and fragment", async () => {
    await withApiBaseUrl("https://api.example.org/?x=1#f", ({ apiOrigin }) => {
      expect(apiOrigin()).toBe("https://api.example.org");
    });
  });

  it("keeps a non-default port, which is part of the origin", async () => {
    await withApiBaseUrl("http://localhost:3001/", ({ apiOrigin }) => {
      expect(apiOrigin()).toBe("http://localhost:3001");
    });
  });

  it("cannot be used to inject extra directives", async () => {
    // Interpolating this value raw would end connect-src and append a wide-open
    // script-src. Going through URL().origin makes that impossible: an origin
    // has no room for a semicolon.
    await withApiBaseUrl("https://api.example.org/; script-src *", ({ apiOrigin, contentSecurityPolicy }) => {
      expect(apiOrigin()).toBe("https://api.example.org");
      const policy = contentSecurityPolicy();
      expect(policy).not.toContain("script-src *");
      expect(directives(policy)["script-src"]).toEqual(["'self'", "'unsafe-inline'"]);
    });
  });

  it("still covers the URL the form actually posts to", async () => {
    // The fetch target may carry a path; the CSP source is its origin, which
    // has to cover that URL or the request is blocked.
    const origin = await withApiBaseUrl("https://api.example.org/v1", ({ apiOrigin }) => apiOrigin());
    const { apiBaseUrl } = await import("@/lib/registration-client");
    expect(new URL(`${apiBaseUrl}/api/register`).origin).toBe(origin);
  });
});

describe("a missing or malformed value fails the build", () => {
  it("throws when the variable is unset", async () => {
    // Neither alternative may ship: `connect-src 'self'` alone silently blocks
    // every registration and looks identical to the backend being down, and a
    // bare `connect-src` with no sources is malformed enough that a browser may
    // drop the whole policy.
    await withApiBaseUrl(undefined, ({ contentSecurityPolicy }) => {
      expect(() => contentSecurityPolicy()).toThrow(/NEXT_PUBLIC_API_BASE_URL is not set/);
    });
  });

  it("throws on a value that is not a URL", async () => {
    await withApiBaseUrl("api.example.org", ({ contentSecurityPolicy }) => {
      expect(() => contentSecurityPolicy()).toThrow(/not a valid URL/);
    });
  });

  it("throws on a non-http scheme", async () => {
    await withApiBaseUrl("javascript:alert(1)", ({ contentSecurityPolicy }) => {
      expect(() => contentSecurityPolicy()).toThrow(/must be http or https/);
    });
  });

  it("names the variable and where to set it", async () => {
    await withApiBaseUrl(undefined, ({ contentSecurityPolicy }) => {
      expect(() => contentSecurityPolicy()).toThrow(/\.env\.example/);
      expect(() => contentSecurityPolicy()).toThrow(/repository variable/);
    });
  });

  it("never emits a connect-src without a source list", async () => {
    // The malformed shape, asserted as unreachable rather than assumed.
    await withApiBaseUrl("https://api.example.org", ({ contentSecurityPolicy }) => {
      expect(directives(contentSecurityPolicy())["connect-src"].length).toBeGreaterThan(1);
    });
    await withApiBaseUrl(undefined, ({ contentSecurityPolicy }) => {
      expect(() => contentSecurityPolicy()).toThrow();
    });
  });
});

describe("the policy itself", () => {
  const policy = () =>
    withApiBaseUrl("https://api.example.org", ({ contentSecurityPolicy }) => contentSecurityPolicy());

  it("allows the backend and self, and nothing else, to be connected to", async () => {
    expect(directives(await policy())["connect-src"]).toEqual(["'self'", "https://api.example.org"]);
  });

  it("locks down the directives that do work in a meta tag", async () => {
    const d = directives(await policy());
    expect(d["default-src"]).toEqual(["'self'"]);
    expect(d["object-src"]).toEqual(["'none'"]);
    expect(d["base-uri"]).toEqual(["'self'"]);
    expect(d["form-action"]).toEqual(["'self'"]);
    expect(d["frame-src"]).toEqual(["'none'"]);
  });

  it("now carries frame-ancestors, which only works as a real header", async () => {
    // This assertion is inverted from what it was. While the policy shipped in
    // a <meta> tag, frame-ancestors was ignored, so listing it would have read
    // as clickjacking protection the site did not have. Delivered from
    // next.config.ts it is enforced, so its ABSENCE would now be the defect.
    expect(directives(await policy())["frame-ancestors"]).toEqual(["'none'"]);
  });

  it("still claims no reporting endpoint, because none is configured", async () => {
    // report-uri/report-to would work as headers now, but nothing collects the
    // reports. Naming an endpoint that does not exist is worse than silence.
    const text = await policy();
    expect(text).not.toContain("report-to");
    expect(text).not.toContain("report-uri");
  });

  it("never allows a wildcard host", async () => {
    for (const sources of Object.values(directives(await policy()))) {
      expect(sources.some(source => source.includes("*"))).toBe(false);
    }
  });
});

describe("the preflight and the render-time check agree", () => {
  // scripts/check-config.mjs re-implements these rules in plain JS because it
  // runs before any TypeScript is compiled. Duplication is only safe if it
  // cannot drift, so every input is put through both.
  const cases = [
    "",
    "https://api.example.org",
    "https://api.example.org/",
    "https://api.example.org/v1/registration",
    "http://localhost:3001",
    "api.example.org",
    "javascript:alert(1)",
    "ftp://api.example.org",
    "not a url at all"
  ];

  it.each(cases)("agrees on %j", async value => {
    const { apiBaseUrlProblem } = await import("../scripts/check-config.mjs");
    const preflightRejects = apiBaseUrlProblem(value.replace(/\/$/, "")) !== null;

    const renderRejects = await withApiBaseUrl(value, ({ apiOrigin }) => {
      try {
        apiOrigin();
        return false;
      } catch {
        return true;
      }
    });

    expect(renderRejects, `disagreement on ${JSON.stringify(value)}`).toBe(preflightRejects);
  });
});
