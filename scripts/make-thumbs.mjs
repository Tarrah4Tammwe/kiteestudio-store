// Builds small WebP copies of every picture in public/images, so the shop never
// depends on Vercel's paid image optimiser. lib/imageLoader.ts serves these for
// any spot that shows a picture at 640px wide or less (cards, thumbnails,
// hero cards on phones) and the original file for anything bigger.
//
//   public/images/products/x/foo-main.jpg  ->  public/t/images/products/x/foo-main.webp
//
// Runs before every build (npm "prebuild") and only makes the ones that are
// missing, so adding a product image needs no extra step. If a thumbnail is
// missing and sharp can't make it, the build fails on purpose rather than
// shipping broken pictures.
import { readdir, stat, mkdir } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve('public');
const SRC = path.join(ROOT, 'images');
const OUT = path.join(ROOT, 't', 'images');
const WIDTH = 640;
const RASTER = /\.(jpe?g|png|webp)$/i;

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (RASTER.test(e.name)) yield p;
  }
}

const exists = (p) => stat(p).then(() => true, () => false);

const todo = [];
for await (const file of walk(SRC)) {
  const rel = path.relative(SRC, file);
  const out = path.join(OUT, rel.replace(RASTER, '.webp'));
  if (!(await exists(out))) todo.push([file, out]);
}

if (todo.length === 0) {
  console.log('thumbs: all present');
  process.exit(0);
}

let sharp;
try { sharp = (await import('sharp')).default; } catch {
  console.error(`thumbs: ${todo.length} missing and sharp is not available. Run "node scripts/make-thumbs.mjs" locally and commit public/t.`);
  process.exit(1);
}

let n = 0;
for (const [file, out] of todo) {
  await mkdir(path.dirname(out), { recursive: true });
  await sharp(file).rotate().resize({ width: WIDTH, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out);
  n++;
}
console.log(`thumbs: made ${n}`);
