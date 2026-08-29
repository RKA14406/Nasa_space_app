/**
 * With GitHub Pages gone there is no base path: Vercel serves from the domain
 * root. This used to read `basePath` out of .next/routes-manifest.json, which
 * also meant the e2e suite could not run before a build had produced that file.
 */
export const previewOrigin = "http://127.0.0.1:4173";
export const sitePath = (path = "/") => path;
