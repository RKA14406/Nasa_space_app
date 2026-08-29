/**
 * Kept as an identity function after the move off GitHub Pages.
 *
 * NEXT_PUBLIC_BASE_PATH existed only because Pages serves a project site from
 * /<repo-name>. Vercel serves from the domain root, so there is no prefix to
 * add. The call sites stay so a future base path (a sub-path custom domain)
 * needs one change here rather than an audit of every <img> and <Image>.
 */
export function assetPath(path: string) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH || ""}${path}`;
}

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://spaceapp-front.vercel.app").replace(/\/$/, "");

export function siteHref(path = "/") {
  return `${siteUrl}${path}`;
}
