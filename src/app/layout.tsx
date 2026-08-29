import "@fontsource/fira-sans/700.css";
import "@fontsource/fira-sans/900.css";
import "@fontsource/overpass/400.css";
import "@fontsource/overpass/600.css";
import "@fontsource/overpass/700.css";
import "./globals.css";
import "./experience.css";
import "./journey.css";
import "./registration.css";
import "./pages.css";
import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { MotionProvider } from "@/components/MotionProvider";
import { siteHref, siteUrl } from "@/lib/site";
import { contentSecurityPolicy } from "@/lib/csp";

export const viewport: Viewport = { themeColor: "#07173f" };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NASA Space Apps Challenge Jordan 2026 — Amman & Aqaba",
    template: "%s — Space Apps Jordan 2026"
  },
  description: "Explore the 2026 NASA Space Apps Challenge Local Events in Amman and Aqaba, Jordan, on November 13–14. Follow the journey and find official registration links.",
  applicationName: "Space Apps Jordan 2026",
  alternates: { canonical: siteHref() },
  openGraph: {
    title: "NASA Space Apps Challenge Jordan 2026",
    description: "The Next Frontier. Two cities, one global challenge: Amman and Aqaba, November 13–14, 2026.",
    url: siteHref(),
    siteName: "Space Apps Jordan 2026",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "NASA Space Apps Challenge Jordan 2026",
    description: "Amman + Aqaba · November 13–14, 2026"
  },
  robots: { index: true, follow: true }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        {/*
          CSP as a meta tag: GitHub Pages cannot set response headers. See
          src/lib/csp.ts for what that costs — frame-ancestors and reporting are
          unavailable this way, and the policy does not pretend otherwise.
        */}
        <meta httpEquiv="Content-Security-Policy" content={contentSecurityPolicy()} />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
      </head>
      <body>
        <MotionProvider>
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <SiteHeader />
        <main id="main-content">{children}</main>
        <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
