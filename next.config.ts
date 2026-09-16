import type { NextConfig } from "next";
import { contentSecurityPolicy } from "./src/lib/csp";

/**
 * VERCEL, NOT GITHUB PAGES.
 *
 * `output: "export"` is gone. It had to be: the bundled Next docs list Headers
 * among the features static export does not support, so the CSP could not move
 * out of a <meta> tag while it stayed. Removing it is what makes real response
 * headers possible, and with them the two protections a meta tag can never
 * carry — frame-ancestors (as X-Frame-Options) and HSTS.
 *
 * `basePath` is gone too. It existed only because Pages serves a project site
 * from /<repo-name>; Vercel serves from the domain root.
 */

const nextConfig: NextConfig = {
  // Every route is already written with a trailing slash — in links, the
  // sitemap, and the e2e suite. Keeping this stops all of them becoming
  // redirects.
  trailingSlash: true,
  poweredByHeader: false,
  compress: true,

  async redirects() {
    return [
      { source: "/locations/", destination: "/event/#locations", permanent: true },
      { source: "/challenges/", destination: "/event/#challenges", permanent: true },
      { source: "/gallery/", destination: "/2025/#gallery", permanent: true },
      { source: "/faq/", destination: "/help/#faq", permanent: true },
      { source: "/contact/", destination: "/help/#contact", permanent: true }
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy() },
          {
            // Meta tags cannot carry frame-ancestors, so until now the site had
            // no clickjacking protection at all — recorded as a known gap in
            // CONTENT_SPEC §10. Real headers are what close it.
            key: "X-Frame-Options",
            value: "DENY"
          },
          {
            // Also header-only. Vercel terminates TLS for *.vercel.app, but a
            // custom domain needs this to survive the first plaintext request.
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload"
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()"
          }
        ]
      }
    ];
  }
};

export default nextConfig;
