import { writeFile } from "node:fs/promises";
import path from "node:path";
import { getRegistrationStore } from "../src/lib/db";

const outputArg = process.argv.find((argument) => argument.startsWith("--out="));
const outputPath = path.resolve(outputArg?.slice(6) || `registrations-${new Date().toISOString().slice(0, 10)}.csv`);

const csvCell = (value: unknown) => {
  let text = Array.isArray(value) ? value.join(" | ") : String(value ?? "");
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
};

const rows = await (await getRegistrationStore()).list();
const headers = [
  "id",
  "createdAt",
  "fullName",
  "email",
  "phone",
  "localEvent",
  "ageGroup",
  "participantProfile",
  "skills",
  "teamStatus",
  "nasaStatus",
  "guardianAcknowledged"
] as const;
const csv = [
  headers.join(","),
  ...rows.map((row) => headers.map((header) => csvCell(row[header])).join(","))
].join("\n");

await writeFile(outputPath, `${csv}\n`, { encoding: "utf8", flag: "wx" });
process.stdout.write(`Exported ${rows.length} registrations to ${outputPath}\n`);
