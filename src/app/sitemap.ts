import type { MetadataRoute } from "next";
import { siteHref } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/register", "/2025", "/privacy"].map((path) => ({
    url: siteHref(`${path}/`),
    lastModified: new Date("2026-08-28"),
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path === "/register" ? 0.9 : 0.5
  }));
}
