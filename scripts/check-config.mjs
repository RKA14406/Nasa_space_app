import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;

/**
 * Preflight for `npm run dev` and `npm run build`.
 *
 * src/lib/csp.ts is the authority on these rules and enforces them again at
 * render time; this script exists purely so the failure is READABLE. Without it
 * the same problem surfaces from inside Next's prerender as a wall of
 * "Error occurred prerendering page /2025" — naming a page that has nothing to
 * do with the fault — wrapped in a stack trace, a code frame and a digest.
 * Someone hitting this at 2am should see the variable and the fix.
 *
 * The rules are duplicated here in ten lines rather than imported, because this
 * runs before any TypeScript is compiled. tests/csp.test.ts asserts the two
 * implementations agree on a table of inputs, so they cannot drift.
 */

// Load .env.local, .env.development etc. exactly as Next would, so the check
// sees the same values the build will.
loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production", { info: () => {}, error: () => {} });

/**
 * True when the value points at a developer's own machine.
 *
 * Moved here from finalize-export.mjs, which used to scan the exported HTML for
 * "localhost" after every build. That script is gone with the static export, so
 * the check moved to the one place that runs before every build and dev start.
 * Checking the value is also stricter than scanning output: it cannot be fooled
 * by an origin that happens not to appear in the pre-rendered HTML.
 */
export function isLocalApiOrigin(value) {
  return /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/.test(value);
}

/** Returns a human-readable problem, or null when the value is usable. */
export function apiBaseUrlProblem(value) {
  if (!value) return "NEXT_PUBLIC_API_BASE_URL is not set";

  let url;
  try {
    url = new URL(value);
  } catch {
    return `NEXT_PUBLIC_API_BASE_URL is not a valid URL (${value})`;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return `NEXT_PUBLIC_API_BASE_URL must be http or https, not ${url.protocol}`;
  }
  if (url.origin === "null") {
    return `NEXT_PUBLIC_API_BASE_URL has no usable origin (${value})`;
  }
  return null;
}

// Importing this file for the agreement test must not exit the process.
const invokedDirectly = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop());

if (invokedDirectly) {
  const apiBaseUrlValue = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");
  const problem = apiBaseUrlProblem(apiBaseUrlValue);

  const isProductionBuild =
    process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production";

  // A production build against localhost is not a warning, it is a broken
  // deployment: the form posts to a machine that does not exist and every
  // submission fails with the generic network error.
  if (!problem && isLocalApiOrigin(apiBaseUrlValue) && isProductionBuild) {
    console.error(
      [
        "",
        "  Configuration error",
        `  NEXT_PUBLIC_API_BASE_URL points at a local machine (${apiBaseUrlValue})`,
        "  but this is a production build.",
        "",
        "  Every registration would fail with the generic network error.",
        "  Set it to the deployed backend origin, for example:",
        "    https://spaceapp-back.vercel.app",
        ""
      ].join("\n")
    );
    process.exit(1);
  }

  if (!problem && isLocalApiOrigin(apiBaseUrlValue)) {
    console.warn(`  Building against a local backend (${apiBaseUrlValue}). Fine for development; not deployable.`);
  }

  if (problem) {
    console.error(
      [
        "",
        "  Configuration error",
        `  ${problem}`,
        "",
        "  This value is the registration backend's origin. It is compiled into",
        "  the bundle at build time and feeds the CSP connect-src, so the build",
        "  cannot continue without it.",
        "",
        "  Local:  add it to .env.local — see .env.example",
        "          NEXT_PUBLIC_API_BASE_URL=http://localhost:3001",
        "",
        "  CI:     set the NEXT_PUBLIC_API_BASE_URL repository variable",
        "          (Settings -> Secrets and variables -> Actions -> Variables).",
        "          It is a variable, not a secret: the value ships in a bundle",
        "          anyone can read. Re-run the Pages workflow after changing it.",
        ""
      ].join("\n")
    );
    process.exit(1);
  }
}
