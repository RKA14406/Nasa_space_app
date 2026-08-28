import { copyFile, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { relative, resolve, sep } from "node:path";

const root = new URL("../", import.meta.url);
const output = new URL("out/", root);
for (const route of ["index.html", "register/index.html", "2025/index.html", "privacy/index.html", "404.html"]) {
  const html = await readFile(new URL(route, output), "utf8");
  if (!html.startsWith("<!DOCTYPE html>") || !html.includes("<h1")) throw new Error(`Incomplete static page: ${route}`);
  if (/localhost|127\.0\.0\.1|\/api\/register/.test(html)) throw new Error(`Unexpected local/server URL in ${route}`);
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
