// Build-time helper: give every <img> in a rendered post that points at a file
// in public/ explicit width/height attributes (read from the file) so the
// browser reserves the right box before the image loads. Markdown images carry
// no intrinsic size, and without one each image pushed the text below it down
// as it arrived (layout shift, CLS) on every post page. Used by Post.astro on
// the rendered slot HTML, so it needs no Markdown-pipeline plugins.
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const PUBLIC = join(process.cwd(), 'public');
const cache = new Map();

function dimensions(src) {
  if (!cache.has(src)) {
    const file = join(PUBLIC, src);
    cache.set(
      src,
      existsSync(file)
        ? sharp(file)
            .metadata()
            .then((m) => {
              // EXIF orientation 5-8 means the stored pixels are rotated 90deg.
              const swap = m.orientation && m.orientation >= 5;
              return swap ? { width: m.height, height: m.width } : { width: m.width, height: m.height };
            })
            .catch(() => null)
        : Promise.resolve(null),
    );
  }
  return cache.get(src);
}

// Autoplaying post videos are multi-megabyte and usually far below the fold,
// yet `autoplay` (and preload="auto") makes the browser start downloading
// them as soon as the tag is parsed, ahead of the images the visitor can
// actually see. Rewrite them to data-autoplay + preload="none" in the HTML;
// the post layout script plays/pauses them as they scroll into/out of view.
/**
 * Intrinsic size of a file in public/, for markup built outside the post
 * pipeline (award and org logos, which are hand-written <img> tags in Astro
 * components). Returns null when the file is missing, so callers can render
 * without the attributes rather than fail the build.
 */
export async function imgSize(src) {
  return (await dimensions(src)) ?? null;
}

// Display size of an .mp4 in public/, read from the video track's 'tkhd' box
// (no ffprobe needed at build time). Post videos carry no width/height, so
// each one rendered a few pixels tall until its first frame arrived, then
// pushed everything below it down: on the STORM post that was a 0.09 layout
// shift on desktop. A rotation in the track matrix (portrait phone video)
// swaps the two.
const videoCache = new Map();
async function videoDimensions(src) {
  if (!videoCache.has(src)) {
    videoCache.set(src, (async () => {
      const file = join(PUBLIC, src);
      if (!existsSync(file)) return null;
      const buf = await readFile(file);
      for (let i = buf.indexOf('tkhd'); i !== -1; i = buf.indexOf('tkhd', i + 4)) {
        const v = i + 4;                          // version byte
        const matrix = v + 4 + (buf[v] === 1 ? 32 : 20) + 16;
        if (matrix + 44 > buf.length) break;
        const w = buf.readUInt32BE(matrix + 36) / 65536;
        const h = buf.readUInt32BE(matrix + 40) / 65536;
        if (!w || !h) continue;                   // audio track: no size
        const rotated = buf.readInt32BE(matrix) === 0 && buf.readInt32BE(matrix + 4) !== 0;
        return rotated ? { width: Math.round(h), height: Math.round(w) } : { width: Math.round(w), height: Math.round(h) };
      }
      return null;
    })().catch(() => null));
  }
  return videoCache.get(src);
}

/** Stamp width/height on post <video> tags that lack them, from the file. */
export async function addVideoSizes(html) {
  const tags = [...html.matchAll(/<video\b[^>]*>[\s\S]*?<\/video>/g)];
  const out = await Promise.all(
    tags.map(async ([block]) => {
      const open = block.match(/^<video\b[^>]*>/)[0];
      if (/\swidth=/.test(open) && /\sheight=/.test(open)) return block;
      const m = block.match(/\ssrc="(\/[^"/][^"]*\.mp4)"/);
      const d = m ? await videoDimensions(m[1]) : null;
      if (!d) return block;
      return block.replace(/^<video/, `<video width="${d.width}" height="${d.height}"`);
    }),
  );
  let i = 0;
  return html.replace(/<video\b[^>]*>[\s\S]*?<\/video>/g, () => out[i++]);
}

export function deferAutoplayVideos(html) {
  return html.replace(/<video\b[^>]*\sautoplay(?:="[^"]*")?[^>]*>/g, (tag) =>
    tag
      .replace(/\sautoplay(?:="[^"]*")?/, ' data-autoplay')
      .replace(/\spreload="[^"]*"/, '')
      .replace(/^<video/, '<video preload="none"'),
  );
}

// Third-party embeds (LinkedIn, X, YouTube, Google Slides) load their whole
// player the moment the iframe gets a src: on the Varda post that was ~1.5 s of
// main-thread blocking from LinkedIn's scripts, and the CryoRoute Slides deck
// downloaded ~21 MB of slide images on page open. loading="lazy" did not stop
// it, because phones treat anything within a few screens as "near". So the src
// moves to data-src here and the post layout script sets it back once the
// embed is about a screen away (no click needed: the embed still appears on
// its own as the reader scrolls). Only https embeds are touched.
export function deferEmbeds(html) {
  return html.replace(/<iframe\b[^>]*>/g, (tag) =>
    tag.replace(/\ssrc="(https:\/\/[^"]+)"/, ' data-src="$1"'),
  );
}

export async function addImgSizes(html) {
  const tags = [...html.matchAll(/<img\b[^>]*>/g)];
  // The first image stays eager only if it is the first media in the post. A
  // post that opens with a video (STORM) had its first <img> near the bottom,
  // and that eager download competed with the video poster at the top.
  const firstImg = tags.length ? tags[0].index : -1;
  const firstOther = html.search(/<(video|iframe)\b/);
  const eagerFirst = firstImg !== -1 && (firstOther === -1 || firstImg < firstOther);
  const out = await Promise.all(
    tags.map(async ([tag], i) => {
      // Markdown images have no loading hint, so a post used to fetch every
      // image at once and the visible ones queued behind the rest. Lazy-load
      // all but the first (the one most likely above the fold), unless the
      // author set loading= explicitly.
      const extra = [];
      if ((i > 0 || !eagerFirst) && !/\sloading=/.test(tag)) extra.push('loading="lazy"', 'decoding="async"');
      if (!(/\swidth=/.test(tag) && /\sheight=/.test(tag))) {
        const m = tag.match(/\ssrc="(\/[^"/][^"]*)"/);
        const d = m ? await dimensions(m[1]) : null;
        if (d && d.width && d.height) extra.push(`width="${d.width}"`, `height="${d.height}"`);
      }
      if (!extra.length) return tag;
      return tag.replace(/\s*\/?>$/, (end) => ' ' + extra.join(' ') + end);
    }),
  );
  let i = 0;
  return html.replace(/<img\b[^>]*>/g, () => out[i++]);
}
