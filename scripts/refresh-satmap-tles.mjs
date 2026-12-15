#!/usr/bin/env node
// Refresh the embedded fallback TLE snapshot (FALLBACK_TLES) in public/satmap.html
// from Celestrak. The globe fetches live data in the browser and only falls
// back to this snapshot when Celestrak cannot be reached, so keep it recent:
// SGP4 drifts a long way on months-old LEO elements.
//
//   npm run satmap:tles
//
// Objects Celestrak no longer tracks ("No GP data found", now an HTTP 404) are
// written as [null, null, name], which the page shows as returned/decayed.
// Any other fetch failure keeps the existing entry untouched.
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = new URL('../public/satmap.html', import.meta.url);
let html = readFileSync(FILE, 'utf8');

// Reuse the page's own OMM -> TLE converter so the two never diverge.
const conv = html.slice(html.indexOf('function tleChecksum'), html.indexOf('// Resolves to'));
const ommToTle = new Function(conv + '\nreturn ommToTle;')();

const START = 'const FALLBACK_TLES = {';
const s = html.indexOf(START);
const e = html.indexOf('\n    };\n', s);
if (s < 0 || e < 0) throw new Error('FALLBACK_TLES block not found');
const oldBlock = html.slice(s + START.length - 1, e + 6).replace(/^\s*\/\/.*$/gm, '');
const old = JSON.parse(oldBlock);

const ids = [...html.matchAll(/\{ id: (\d+), group:/g)].map((m) => m[1]);
const out = {};
for (const id of ids) {
  const name = old[id]?.[2] ?? null;
  try {
    const r = await fetch(`https://celestrak.org/NORAD/elements/gp.php?CATNR=${id}&FORMAT=JSON`);
    const text = (await r.text()).trim();
    if (/no gp data/i.test(text)) {
      out[id] = [null, null, name];
      console.log(id, 'no GP data (decayed / reentered)');
    } else if (r.ok) {
      const omm = JSON.parse(text)[0];
      out[id] = [...ommToTle(omm), name || omm.OBJECT_NAME];
      console.log(id, 'epoch', omm.EPOCH);
    } else throw new Error('HTTP ' + r.status);
  } catch (err) {
    console.warn(id, 'fetch failed, keeping old entry:', err.message);
    if (old[id]) out[id] = old[id];
  }
}

const body = Object.entries(out)
  .map(([id, v]) => `      ${JSON.stringify(id)}: [\n        ${v.map((x) => JSON.stringify(x)).join(',\n        ')}\n      ]`)
  .join(',\n');
html = html.slice(0, s) + START + '\n' + body + html.slice(e);
writeFileSync(FILE, html);
console.log(`wrote ${Object.keys(out).length} entries`);
