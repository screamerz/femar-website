// Builds the site into _site/ and turns every photo in /gallery into the gallery.
//  - resizes each photo (full size + thumbnail) so big phone photos load fast
//  - fixes phone rotation, strips location (GPS) data
//  - captions come from the file name:  "Large-shaft-keyway.jpg" -> "Large shaft keyway"
//  - order: files are sorted by name, so prefix with numbers to control it (01-..., 02-...)
//    Leave numbers off and the newest-uploaded photos show first.
import { readdir, mkdir, copyFile, writeFile, rm, stat } from "node:fs/promises";
import { join, extname, basename } from "node:path";
import { execSync } from "node:child_process";
import sharp from "sharp";

const OUT = "_site";
const SRC_GALLERY = "gallery";
const IMG_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".tif", ".tiff"]);
const STATIC = ["index.html", "assets", "CNAME", "favicon.ico", "robots.txt"];

async function exists(p) { try { await stat(p); return true; } catch { return false; } }
async function copyDir(src, dst) {
  await mkdir(dst, { recursive: true });
  for (const e of await readdir(src, { withFileTypes: true })) {
    const s = join(src, e.name), d = join(dst, e.name);
    if (e.isDirectory()) await copyDir(s, d); else await copyFile(s, d);
  }
}
function caption(file) {
  let n = basename(file, extname(file))
    .replace(/^\d+[\s._-]*/, "")       // drop leading order number
    .replace(/[_-]+/g, " ").trim();
  if (/^(img|dsc|pxl|photo|image|screenshot)\b/i.test(n) || /^\d[\d\s]*$/.test(n)) return ""; // camera names -> no caption
  return n.charAt(0).toUpperCase() + n.slice(1);
}
function addedTime(file) {   // when the photo was added to the repo (git), falls back to file time
  try { return Number(execSync(`git log --diff-filter=A --format=%ct -1 -- "${file}"`).toString().trim()) || 0; }
  catch { return 0; }
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
for (const f of STATIC) {
  if (!(await exists(f))) continue;
  if ((await stat(f)).isDirectory()) await copyDir(f, join(OUT, f)); else await copyFile(f, join(OUT, f));
}

const files = (await exists(SRC_GALLERY) ? await readdir(SRC_GALLERY) : [])
  .filter(f => IMG_EXT.has(extname(f).toLowerCase()) && !f.startsWith("."));
const numbered = files.some(f => /^\d/.test(f));
const ordered = numbered
  ? files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  : files.map(f => [f, addedTime(join(SRC_GALLERY, f))]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(x => x[0]);

await mkdir(join(OUT, "gallery/full"), { recursive: true });
await mkdir(join(OUT, "gallery/thumb"), { recursive: true });
const list = [];
for (const f of ordered) {
  const name = basename(f, extname(f)).replace(/[^a-zA-Z0-9._-]+/g, "-") + ".jpg";
  const src = join(SRC_GALLERY, f);
  try {
    const full = await sharp(src).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true }).toFile(join(OUT, "gallery/full", name));
    const th = await sharp(src).rotate().resize({ width: 800, height: 600, fit: "cover", position: "attention" })
      .jpeg({ quality: 78, mozjpeg: true }).toFile(join(OUT, "gallery/thumb", name));
    list.push({ src: `gallery/full/${name}`, thumb: `gallery/thumb/${name}`, caption: caption(f), w: th.width, h: th.height });
    console.log("✓", f, `${full.width}×${full.height}`);
  } catch (e) { console.warn("✗ skipped", f, "-", e.message); }
}
await writeFile(join(OUT, "gallery.json"), JSON.stringify(list, null, 1));
console.log(`Built ${OUT}/ with ${list.length} gallery photo(s).`);
