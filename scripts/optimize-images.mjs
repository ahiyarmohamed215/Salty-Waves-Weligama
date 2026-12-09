/**
 * Pre-optimise source photographs for static hosting (next/image optimiser is unavailable
 * in static export). Put originals in ./assets-src/<folder>/<name>.(jpg|png) and run:
 *   npm run images
 * Outputs WebP files to ./public/images/<folder>/<name>.webp (max 1920px wide, ~q72).
 */
import { readdir, mkdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC = path.resolve("assets-src");
const OUT = path.resolve("public/images");

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])),
  );
  return files.flat();
}

const files = (await walk(SRC)).filter((f) => /\.(jpe?g|png)$/i.test(f) && !path.relative(SRC, f).startsWith("logo"));
for (const file of files) {
  const rel = path.relative(SRC, file);
  const outFile = path.join(OUT, rel).replace(/\.(jpe?g|png)$/i, ".webp");
  await mkdir(path.dirname(outFile), { recursive: true });
  await sharp(file).rotate().resize({ width: 1920, withoutEnlargement: true }).webp({ quality: 78 }).toFile(outFile);
  // Also produce a 1200x630 JPEG for Open Graph from the og folder
  if (rel.startsWith("og")) {
    await sharp(file).rotate().resize(1200, 630, { fit: "cover" }).jpeg({ quality: 82 }).toFile(outFile.replace(".webp", ".jpg"));
  }
  const { size } = await stat(outFile);
  console.log(`${rel} → ${path.relative(process.cwd(), outFile)} (${Math.round(size / 1024)} KB)`);
}
