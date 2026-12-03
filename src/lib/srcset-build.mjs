// Astro integration: after `astro build`, generate the responsive image copies
// that addImgSizes() (src/lib/img-size.mjs) referenced in post srcsets.
//
// It scans the built HTML for /_img/... URLs rather than being told the list,
// so whatever the pages ask for is exactly what gets made. Each copy is a WebP
// resize of the original in public/. Copies are cached under
// node_modules/.cache/srcset keyed by the same content-hashed name, so a local
// rebuild only processes new or changed photos.
import { readdir, readFile, mkdir, copyFile, access } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { parseVariant } from './img-size.mjs';

const ROOT = process.cwd();
const CACHE = join(ROOT, 'node_modules', '.cache', 'srcset');

async function* htmlFiles(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* htmlFiles(p);
    else if (e.name.endsWith('.html')) yield p;
  }
}

const exists = (p) => access(p).then(() => true, () => false);

export default function srcsetVariants() {
  return {
    name: 'srcset-variants',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const urls = new Set();
        for await (const f of htmlFiles(out)) {
          for (const m of (await readFile(f, 'utf8')).matchAll(/\/_img\/[^\s"',]+\.webp/g)) urls.add(m[0]);
        }
        let made = 0, cached = 0;
        const list = [...urls];
        const worker = async () => {
          for (let url; (url = list.pop()); ) {
            const v = parseVariant(url);
            if (!v) throw new Error(`srcset: unrecognised copy URL ${url}`);
            const dest = join(out, url);
            const hit = join(CACHE, url);
            await mkdir(dirname(dest), { recursive: true });
            if (await exists(hit)) { await copyFile(hit, dest); cached++; continue; }
            await sharp(join(ROOT, 'public', v.src))
              .rotate() // honour EXIF orientation, as the width/height stamping does
              .resize({ width: v.width, withoutEnlargement: true })
              .webp({ quality: 75, effort: 5 })
              .toFile(dest);
            await mkdir(dirname(hit), { recursive: true });
            await copyFile(dest, hit);
            made++;
          }
        };
        await Promise.all(Array.from({ length: 6 }, worker));
        logger.info(`${urls.size} responsive image copies (${made} generated, ${cached} from cache)`);
      },
    },
  };
}
