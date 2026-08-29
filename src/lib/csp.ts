import { apiBaseUrl } from "./registration-client";

/**
 * The Content Security Policy, shipped as a <meta http-equiv> tag.
 *
 * WHAT A META TAG CANNOT DO
 * GitHub Pages serves static files and cannot set response headers, so this is
 * the only delivery mechanism available. Two directives are ignored entirely
 * when delivered this way and are therefore NOT part of this policy:
 *
 *   - frame-ancestors — clickjacking protection. Unavailable. Nothing here
 *     prevents the site being framed; that needs a real response header, which
 *     means moving off Pages to a host that can set one.
 *   - Strict-Transport-Security — not a CSP directive at all, but worth stating
 *     alongside: it is a header only. GitHub Pages sets its own HSTS on
 *     *.github.io, so the default domain is covered by GitHub rather than by us;
 *     a custom domain would need HSTS from whatever fronts it.
 *
 * `report-uri`/`report-to` are also ignored in meta, so violations are visible
 * in the browser console and nowhere else. This policy is a real reduction in
 * attack surface, not a complete one, and the gap is the point of this comment.
 *
 * WHY 'unsafe-inline' IS PRESENT
 * Next.js static export inlines its bootstrap and route data as <script> tags.
 * A nonce has to be generated per response, which requires a server; there is
 * none. So script-src cannot be tightened without either giving up static
 * export or hashing every inline script on every build. Recorded rather than
 * hidden: this is the weakest part of the policy.
 */

/** Thrown at build time. A CSP problem must never become a runtime surprise. */
export class CspConfigurationError extends Error {
  constructor(detail: string) {
    super(
      `Cannot build the Content Security Policy: ${detail}\n` +
        "  NEXT_PUBLIC_API_BASE_URL must be the registration backend's origin,\n" +
        "  for example https://api.example.org — see .env.example. In CI it is a\n" +
        "  repository variable read by .github/workflows/pages.yml."
    );
    this.name = "CspConfigurationError";
  }
}

/**
 * The API origin, in the form connect-src actually accepts: scheme, host and
 * port, with any path, query, trailing slash or credentials stripped.
 *
 * `new URL(...).origin` does the normalisation, and doing it here rather than
 * interpolating the raw value also closes an injection route: a value
 * containing `;` would otherwise end the directive and append new ones to the
 * policy. An origin cannot contain one.
 *
 * THE UNSET CASE FAILS THE BUILD, DELIBERATELY.
 * The alternatives were both worse than a broken build:
 *   - Emitting `connect-src 'self'` alone silently blocks every registration.
 *     The page shows the generic network error and looks exactly like the
 *     backend being down, which is the hardest possible thing to diagnose.
 *   - Emitting a bare `connect-src` with no source list is malformed; browsers
 *     may drop the ENTIRE policy, so a missing variable would silently disable
 *     every other directive here too.
 * Failing loudly at build time is the only option that cannot ship.
 *
 * This throws in `next dev` as well as `next build`. That is intentional and
 * matches how the backend's env.ts refuses to boot without its required values:
 * a checkout without this variable has a form that cannot submit, so finding out
 * at startup beats finding out from a participant.
 */
export function apiOrigin(): string {
  if (!apiBaseUrl) {
    throw new CspConfigurationError("NEXT_PUBLIC_API_BASE_URL is not set");
  }

  let url: URL;
  try {
    url = new URL(apiBaseUrl);
  } catch {
    throw new CspConfigurationError(`NEXT_PUBLIC_API_BASE_URL is not a valid URL (${apiBaseUrl})`);
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new CspConfigurationError(`NEXT_PUBLIC_API_BASE_URL must be http or https, not ${url.protocol}`);
  }

  // "null" is what URL reports for an opaque origin. Nothing usable produces it
  // here, but a CSP source of the literal string "null" would be nonsense.
  if (url.origin === "null") {
    throw new CspConfigurationError(`NEXT_PUBLIC_API_BASE_URL has no usable origin (${apiBaseUrl})`);
  }

  return url.origin;
}

export function contentSecurityPolicy(): string {
  // connect-src comes from the same value the form posts to, so the policy
  // cannot drift from the fetch target. A CSP that blocks your own API is a
  // silent failure: the browser refuses the request and the page shows a
  // network error that looks exactly like the backend being down.
  const api = apiOrigin();

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "form-action 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self' ${api}`,
    "frame-src 'none'",
    "manifest-src 'self'",
    "upgrade-insecure-requests"
  ].join("; ");
}
