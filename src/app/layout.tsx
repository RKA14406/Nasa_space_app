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
  /*
   * The organizer's key visual, used as the share card.
   *
   * This is the one place its baked-in type is an ASSET rather than a problem:
   * a share card is an image, so the event name, dates, cities and logos have
   * to be pixels. On a page they would print twice, because the heading beside
   * them already says the same thing in live text -- which is why the hero band
   * was removed.
   *
   * Until now the site declared twitter.card "summary_large_image" and shipped
   * no image at all, so every WhatsApp, LinkedIn and Twitter share rendered a
   * blank card. The brief was built around sharing this event; that was a real
   * defect, not a nicety.
   */
  openGraph: {
    title: "NASA Space Apps Challenge Jordan 2026",
    description: "The Next Frontier. Two cities, one global challenge: Amman and Aqaba, November 13–14, 2026.",
    url: siteHref(),
    siteName: "Space Apps Jordan 2026",
    type: "website",
    images: [{
      url: "/og-image.jpg",
      width: 1200,
      height: 630,
      alt: "NASA Space Apps Challenge Jordan 2026, 13–14 November, Amman & Aqaba"
    }]
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-image.jpg"],
    title: "NASA Space Apps Challenge Jordan 2026",
    description: "Amman + Aqaba · November 13–14, 2026"
  },
  robots: { index: true, follow: true }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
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
