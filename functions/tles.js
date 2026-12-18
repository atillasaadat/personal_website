// GET /tles: the orbital elements for every satellite on the homepage globe,
// in one same-origin response.
//
// Why this exists: the globe used to make one browser request per satellite to
// celestrak.org (22 of them), and the orbits could not appear until the slowest
// one answered. Measured on the live site that was 2.4 to 8.8 s, 7.3 s on slow
// 4G. Here the elements are kept in D1 and refreshed from Celestrak by the
// server at most once a day, so the browser makes one small request that
// Cloudflare answers from the database in a few milliseconds.
//
// Refresh is lazy (Pages Functions have no cron): the first request after the
// data turns 24 h old is answered immediately with the stored copy, and the
// refresh runs behind it (waitUntil), so no visitor ever waits on Celestrak.
// Only the very first request ever (an empty table), or a satellite newly added
// to the list, waits for a fetch.
//
// What is stored is Celestrak's raw OMM JSON per object, not TLE text: the
// page already converts OMM to TLE (ommToTle in satmap.html, which handles
// catalog numbers past 99999), so there is a single converter to maintain.
// `null` means Celestrak confirmed "No GP data found" (decayed or returned).
//
// The table is created on first use as well as being in schema.sql: applying
// schema.sql to the deployed database is a manual step that has been missed
// before (see `npm run db:check`), and this Function must not depend on it.
import { SATMAP_IDS } from './_satmap-ids.js';

const MAX_AGE_MS = 24 * 3600 * 1000;
// After a refresh attempt, do not try again for this long (Celestrak down).
const RETRY_AFTER_MS = 15 * 60 * 1000;
const FETCH_TIMEOUT_MS = 8000;
// Row 0 records when a refresh was last attempted, success or not.
const ATTEMPT_ROW = 0;

const CREATE = `CREATE TABLE IF NOT EXISTS tles (
  norad      INTEGER PRIMARY KEY,
  omm        TEXT,
  fetched_at INTEGER NOT NULL
)`;

async function readRows(db) {
  try {
    return (await db.prepare('SELECT norad, omm, fetched_at FROM tles').all()).results || [];
  } catch (e) {
    if (!/no such table/i.test(String(e && e.message))) throw e;
    await db.prepare(CREATE).run();
    return [];
  }
}

async function fetchOmm(id) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const r = await fetch(
      `https://celestrak.org/NORAD/elements/gp.php?CATNR=${id}&FORMAT=JSON`,
      { signal: ctrl.signal, headers: { 'User-Agent': 'atillasaadat.com globe (daily refresh)' } },
    );
    const text = (await r.text()).trim();
    // Celestrak answers this with HTTP 404 now (it used to be 200).
    if (/no gp data/i.test(text)) return { gone: true };
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const omm = JSON.parse(text)[0];
    if (!omm || !omm.EPOCH) throw new Error('unparseable GP response');
    return { omm };
  } finally {
    clearTimeout(t);
  }
}

let inflight = null;

// Fetch `ids` from Celestrak in parallel and store what came back. A failure
// for one object leaves its previous row untouched.
function refresh(db, ids) {
  if (inflight) return inflight;
  inflight = (async () => {
    const now = Date.now();
    await db
      .prepare('INSERT INTO tles (norad, omm, fetched_at) VALUES (?, NULL, ?) ON CONFLICT(norad) DO UPDATE SET fetched_at = excluded.fetched_at')
      .bind(ATTEMPT_ROW, now)
      .run();
    await Promise.allSettled(
      ids.map(async (id) => {
        let res;
        try { res = await fetchOmm(id); } catch (e) { return; }
        await db
          .prepare('INSERT INTO tles (norad, omm, fetched_at) VALUES (?, ?, ?) ON CONFLICT(norad) DO UPDATE SET omm = excluded.omm, fetched_at = excluded.fetched_at')
          .bind(id, res.gone ? null : JSON.stringify(res.omm), Date.now())
          .run();
      }),
    );
  })().finally(() => { inflight = null; });
  return inflight;
}

function body(rows) {
  const omm = {};
  let oldest = Infinity;
  for (const r of rows) {
    if (r.norad === ATTEMPT_ROW || !SATMAP_IDS.includes(r.norad)) continue;
    omm[r.norad] = r.omm ? JSON.parse(r.omm) : null;
    oldest = Math.min(oldest, r.fetched_at);
  }
  return { fetched: Number.isFinite(oldest) ? oldest : null, omm };
}

export async function onRequestGet(context) {
  const { env } = context;
  if (!env || !env.DB) return new Response('no database', { status: 503 });

  let rows = await readRows(env.DB);
  const now = Date.now();
  const byId = new Map(rows.map((r) => [r.norad, r]));
  const attempted = byId.get(ATTEMPT_ROW)?.fetched_at ?? 0;
  const mayRetry = now - attempted > RETRY_AFTER_MS;

  const missing = SATMAP_IDS.filter((id) => !byId.has(id));
  const stale = SATMAP_IDS.filter((id) => byId.has(id) && now - byId.get(id).fetched_at > MAX_AGE_MS);

  try {
    if (missing.length && mayRetry) {
      // Nothing (or not everything) to serve yet: this one request waits.
      await refresh(env.DB, SATMAP_IDS.filter((id) => missing.includes(id) || stale.includes(id)));
      rows = await readRows(env.DB);
    } else if (stale.length && mayRetry) {
      // Serve the stored copy now, refresh behind it.
      const p = refresh(env.DB, SATMAP_IDS).catch(() => {});
      if (context.waitUntil) context.waitUntil(p);
    }
  } catch (e) { /* serve whatever is stored */ }

  return new Response(JSON.stringify(body(rows)), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      // Short browser cache: the data changes daily, and the homepage warms
      // this same entry for the globe iframe.
      'cache-control': 'public, max-age=600',
    },
  });
}
