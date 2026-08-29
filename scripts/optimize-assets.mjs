import path from "node:path";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const root = process.cwd();
const source = path.join(root, ".research", "originals");

const jobs = [
  {
    input: "wessam-sweiss.jpg",
    output: "public/images/leads/wessam-sweiss.webp",
    transform: (image) => image.extract({ left: 1500, top: 350, width: 3000, height: 3600 }).resize(1500, 1800)
  },
  {
    input: "kamal-dia.png",
    output: "public/images/leads/kamal-dia.webp",
    transform: (image) => image.resize(1500, 1875, { fit: "cover", position: "centre" })
  },
  {
    input: "salam-abualhayjaa.png",
    output: "public/images/organizer/salam-abualhayjaa.webp",
    transform: (image) => image.resize(1500, 1875, { fit: "cover", position: "centre" })
  },
  ...[
    "2025-group-social",
    "2025-first-place",
    "2025-second-place",
    "2025-third-place",
    "2025-vr",
    "2025-hacking"
  ].map((name) => ({
    input: `${name}.png`,
    output: `public/images/2025/${name}.webp`,
    transform: (image) => image.resize({ width: 960, withoutEnlargement: true })
  })),
  {
    // Organizer-supplied official key visual, 5125x2888 PNG (18.1 MB).
    // CROPPED to the imagery only. The artwork's left ~45% carries the event
    // name, dates, cities and logos as baked-in type, and the hero renders all
    // of that as live text directly above -- shipping the whole frame printed
    // it twice. This window keeps the astronaut head-to-feet, Earth, the flag
    // and the citadel columns, and is already 16:9 so nothing is squashed.
    input: ".research/originals/NASA SPACE APPS CHALLENGE 2026 (1).png",
    output: "public/images/hero/space-apps-jordan-2026.webp",
    transform: (image) =>
      image.extract({ left: 2306, top: 651, width: 2819, height: 1586 }).resize(2560, 1440)
  }
];

for (const job of jobs) {
  const outputPath = path.join(root, job.output);
  await mkdir(path.dirname(outputPath), { recursive: true });
  await job.transform(sharp(path.join(source, job.input))).webp({ quality: 84, effort: 5 }).toFile(outputPath);
  process.stdout.write(`optimized ${job.output}\n`);
}
