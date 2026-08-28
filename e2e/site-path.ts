import { readFileSync } from "node:fs";

const { basePath } = JSON.parse(readFileSync(".next/routes-manifest.json", "utf8")) as { basePath: string };
export const previewOrigin = "http://127.0.0.1:4173";
export const sitePath = (path = "/") => `${basePath}${path}`;
