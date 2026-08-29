import { copyFile, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { relative, resolve, sep } from "node:path";

const root = new URL("../", import.meta.url);
const output = new URL("out/", root);

// The CSP meta tag embeds NEXT_PUBLIC_API_BASE_URL in connect-src, so a build
// against a local backend legitimately puts "localhost" in every page. That is
// fine locally and NOT fine in something deployable, so the two cases are
// separated rather than the check being loosened for both.
// Read the origin out of the built CSP rather than from process.env: this
// script runs outside Next, so it never sees .env.local and would judge the
// artifact against a different value than the one baked into it. Whatever
// connect-src declares IS the API origin, by construction.
function apiOriginFrom(html) {
  const meta = html.match(/content-security-policy"\s+content="([^"]*)"/i)
    || html.match(/content="([^"]*connect-src[^"]*)"/i);
  // The attribute is HTML-escaped, and &#x27; ends in a semicolon — splitting
  // the raw string on ";" cuts every directive in half at the first quote.
  const policy = (meta?.[1] ?? "").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"');
  const connect = policy.split(";").map(part => part.trim()).find(part => part.startsWith("connect-src"));
  return connect?.split(/\s+/).find(token => /^https?:\/\//.test(token)) ?? "";
}

let apiBaseUrl = "";
let apiIsLocal = false;

for (const route of ["index.html", "register/index.html", "2025/index.html", "privacy/index.html", "404.html"]) {
  const html = await readFile(new URL(route, output), "utf8");
  if (!html.startsWith("<!DOCTYPE html>") || !html.includes("<h1")) throw new Error(`Incomplete static page: ${route}`);

  apiBaseUrl = apiOriginFrom(html) || apiBaseUrl;
  apiIsLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:|$)/.test(apiBaseUrl);

  // Everything except the API origin the CSP itself declares. A stray localhost
  // anywhere else is drift and still fails the build, exactly as before.
  const withoutApiOrigin = apiIsLocal ? html.split(apiBaseUrl).join("<local-api-origin>") : html;
  if (/localhost|127\.0\.0\.1|\/api\/register/.test(withoutApiOrigin)) {
    throw new Error(`Unexpected local/server URL in ${route}`);
  }
}

if (apiIsLocal) {
  // Loud, and on every build, because a deployed site whose form posts to
  // localhost fails for every participant with the generic network error.
  console.warn([
    "",
    `  WARNING: built against a LOCAL backend (${apiBaseUrl}).`,
    "  This artifact is not deployable: the registration form will fail for",
    "  everyone. Set the NEXT_PUBLIC_API_BASE_URL repository variable to the",
    "  deployed backend origin and re-run the Pages workflow.",
    ""
  ].join("\n"));
} else if (!apiBaseUrl) {
  console.warn("\n  WARNING: NEXT_PUBLIC_API_BASE_URL is unset; the form will refuse to submit.\n");
}

async function verifyFiles(directory) {
  for (const name of await readdir(directory)) {
    const entry = new URL(name, directory);
    if (/^(api|node_modules|\.env.*|\.data|qa|output)$|\.(db|sqlite3?|webm|mp4|map)$/i.test(name)) {
      throw new Error(`Unexpected file in static deployment: ${fileURLToPath(entry)}`);
    }
    const info = await stat(entry);
    if (info.isDirectory()) await verifyFiles(new URL(`${name}/`, directory));
    else {
      // Next.js #92339: Windows export writes nested RSC segments, while the
      // browser requests flat dot-separated names. Linux exports need no change.
      const parts = relative(fileURLToPath(output), fileURLToPath(entry)).split(sep);
      const segment = parts.findIndex(part => part.startsWith("__next."));
      if (segment >= 0 && segment < parts.length - 1 && name.endsWith(".txt")) {
        await copyFile(entry, resolve(fileURLToPath(output), ...parts.slice(0, segment), parts.slice(segment).join(".")));
      }
    }
  }
}

await verifyFiles(output);
await writeFile(new URL(".nojekyll", output), "");
await copyFile(new URL("index.html", output), new URL("index.html", root));
console.log("Static export verified. Homepage: index.html; deployable website: out/");
