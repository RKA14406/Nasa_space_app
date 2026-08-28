/** Public assets need the prefix explicitly; next/link applies it automatically. */
export function assetPath(path: string) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH || ""}${path}`;
}

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://rka14406.github.io/Nasa_space_app").replace(/\/$/, "");

export function siteHref(path = "/") {
  return `${siteUrl}${path}`;
}
