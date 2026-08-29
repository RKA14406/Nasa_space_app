import { apiBaseUrl } from "./registration-client";

/**
 * The Content Security Policy, delivered as a real response header from
 * next.config.ts.
 *
 * IT USED TO BE A <meta> TAG, because GitHub Pages cannot set response headers.
 * That cost two things a meta tag can never carry, both now restored:
 *   - `frame-ancestors` — clickjacking protection, ignored in meta.
 *   - reporting (`report-uri` / `report-to`), also ignored in meta.
 * HSTS is not a CSP directive and is set alongside this in next.config.ts.
 *
 * WHY 'unsafe-inline' IS STILL PRESENT
 * Next inlines its bootstrap and route payload as <script> tags. Tightening
 * this needs a per-request nonce, which needs the response to be generated per
 * request — now possible without static export, but it requires proxy wiring
 * and a nonce threaded through the layout. Recorded as the weakest part of the
 * policy and the obvious next hardening step, not done here.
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
    // Only enforceable as a header. It was deliberately absent while this
    // shipped in a <meta> tag, because listing it there would have read as
    // protection the site did not have.
    "frame-ancestors 'none'",
    "manifest-src 'self'",
    "upgrade-insecure-requests"
  ].join("; ");
}
