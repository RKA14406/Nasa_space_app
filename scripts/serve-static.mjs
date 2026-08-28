// Local preview only. GitHub Pages serves the exported files in production.
import { createReadStream } from "node:fs";
import { readFile, realpath, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const { values } = parseArgs({ options: {
  port: { type: "string", default: process.env.PORT || "3000" },
  hostname: { type: "string", default: "127.0.0.1" }
} });
const output = fileURLToPath(new URL("../out/", import.meta.url));
const { basePath } = JSON.parse(await readFile(new URL("../.next/routes-manifest.json", import.meta.url), "utf8"));
await stat(resolve(output, "index.html"));
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".woff": "font/woff", ".woff2": "font/woff2" };
const inside = (path) => { const name = relative(output, path); return name !== ".." && !name.startsWith(`..${sep}`) && !isAbsolute(name); };

createServer(async (request, response) => {
  if (!["GET", "HEAD"].includes(request.method)) {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end();
    return;
  }
  try {
    const url = new URL(request.url, "http://preview.local");
    const pathname = decodeURIComponent(url.pathname);
    if (basePath && (pathname === "/" || pathname === basePath)) {
      response.writeHead(308, { Location: `${basePath}/${url.search}` });
      response.end();
      return;
    }
    if (!pathname.startsWith(`${basePath}/`) || /[\\\0]/.test(pathname)) throw new Error("Not found");
    const localPath = pathname.slice(basePath.length);
    if (localPath.split("/").some(part => part.startsWith("."))) throw new Error("Not found");
    let file = resolve(output, `.${localPath}`);
    if (!inside(file)) throw new Error("Not found");
    let info = await stat(file);
    if (info.isDirectory()) {
      if (!pathname.endsWith("/")) {
        response.writeHead(308, { Location: `${url.pathname}/${url.search}` });
        response.end();
        return;
      }
      file = resolve(file, "index.html");
      info = await stat(file);
    }
    if (!info.isFile() || !inside(await realpath(file))) throw new Error("Not found");
    response.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream", "Content-Length": info.size, "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff" });
    if (request.method === "HEAD") response.end();
    else createReadStream(file).on("error", () => response.destroy()).pipe(response);
  } catch {
    response.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    if (request.method === "HEAD") response.end();
    else createReadStream(resolve(output, "404.html")).on("error", () => response.end("Not found")).pipe(response);
  }
}).listen(Number(values.port), values.hostname, () => {
  console.log(`Static preview: http://${values.hostname}:${values.port}${basePath}/`);
});
