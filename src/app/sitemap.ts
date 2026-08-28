import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return ["", "/register", "/2025", "/privacy"].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date("2026-08-27"),
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path === "/register" ? 0.9 : 0.5
  }));
}
