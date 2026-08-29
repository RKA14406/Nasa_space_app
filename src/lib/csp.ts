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
export function contentSecurityPolicy(): string {
  // connect-src comes from the same value the form posts to, so the policy
  // cannot drift from the fetch target. A CSP that blocks your own API is a
  // silent failure: the browser refuses the request and the page shows a
  // network error that looks exactly like the backend being down.
  const api = apiBaseUrl ? ` ${apiBaseUrl}` : "";

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "form-action 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self'${api}`,
    "frame-src 'none'",
    "manifest-src 'self'",
    "upgrade-insecure-requests"
  ].join("; ");
}
