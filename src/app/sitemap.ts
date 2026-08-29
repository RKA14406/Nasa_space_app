import type { MetadataRoute } from "next";
import { siteHref } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // /terms and /privacy are intentionally absent: both are placeholders awaiting
  // legal review and are marked noindex until they carry real content.
  const routes = ["", "/about", "/event", "/locations", "/challenges", "/2025", "/gallery", "/faq", "/contact", "/register"];
  return routes.map((path) => ({
    url: siteHref(`${path}/`),
    lastModified: new Date("2026-08-29"),
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path === "/register" ? 0.9 : 0.6
  }));
}
