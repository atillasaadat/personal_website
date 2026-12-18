import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createTestDb, type TestDb } from './_analytics';
// @ts-expect-error - plain JS Cloudflare Pages Functions, no types
import { onRequestGet } from '../../functions/tles.js';
// @ts-expect-error - plain JS module
import { SATMAP_IDS } from '../../functions/_satmap-ids.js';

// /tles serves the globe's orbital elements from D1, refreshed from Celestrak
// at most daily. Celestrak is replaced by a stub fetch here: no network, and
// the database is the throwaway in-memory one from _analytics.ts.

const HOUR = 3600 * 1000;
const GONE_ID = 56965; // answers "No GP data found" in every test

type Behaviour = 'ok' | 'gone' | 'fail';
let calls: number[] = [];
let behave: (id: number) => Behaviour = (id) => (id === GONE_ID ? 'gone' : 'ok');
let epoch = '2026-12-15T10:49:58.253088';
const realFetch = globalThis.fetch;

test.beforeEach(() => {
  calls = [];
  epoch = '2026-12-15T10:49:58.253088';
  behave = (id) => (id === GONE_ID ? 'gone' : 'ok');
  globalThis.fetch = (async (url: string) => {
    const id = Number(new URL(url).searchParams.get('CATNR'));
    calls.push(id);
    const b = behave(id);
    if (b === 'fail') throw new Error('network down');
    if (b === 'gone') return new Response('No GP data found', { status: 404 });
    return new Response(JSON.stringify([{ OBJECT_NAME: 'SAT-' + id, NORAD_CAT_ID: id, EPOCH: epoch }]));
  }) as never;
});
test.afterEach(() => { globalThis.fetch = realFetch; });
// The stub and the call log are shared, so keep this file's tests in order.
test.describe.configure({ mode: 'serial' });

function get(db: TestDb | null) {
  const pending: Promise<unknown>[] = [];
  const ctx = {
    request: new Request('https://atillasaadat.com/tles'),
    env: db ? { DB: db.binding } : {},
    waitUntil: (p: Promise<unknown>) => { pending.push(p); },
  };
  return { done: () => Promise.all(pending), res: onRequestGet(ctx) as Promise<Response> };
}
const ageEverything = (db: TestDb, ms: number) => db.query('UPDATE tles SET fetched_at = fetched_at - ?', ms);

test('the first request fetches every satellite, stores it, and returns it', async () => {
  const db = createTestDb();
  const { res } = get(db);
  const body = await (await res).json();
  expect(calls.sort()).toEqual([...SATMAP_IDS].sort());
  expect(Object.keys(body.omm)).toHaveLength(SATMAP_IDS.length);
  expect(body.omm[52757].EPOCH).toBe(epoch);
  expect(body.omm[GONE_ID]).toBeNull(); // confirmed decayed/returned
  expect(body.fetched).toBeGreaterThan(Date.now() - 60_000);
  expect(db.count('tles')).toBe(SATMAP_IDS.length + 1); // + the attempt marker row
});

test('within 24 h nothing is fetched again', async () => {
  const db = createTestDb();
  await (await get(db).res).json();
  calls = [];
  ageEverything(db, 23 * HOUR);
  const { res, done } = get(db);
  expect((await res).status).toBe(200);
  await done();
  expect(calls).toEqual([]);
});

test('after 24 h the stored copy is served at once and refreshed behind it', async () => {
  const db = createTestDb();
  await (await get(db).res).json();
  calls = [];
  ageEverything(db, 25 * HOUR);
  epoch = '2026-12-16T08:00:00.000000';

  const { res, done } = get(db);
  const first = await (await res).json();
  expect(first.omm[52757].EPOCH).toBe('2026-12-15T10:49:58.253088'); // stale copy, not blocked on Celestrak

  await done(); // the background refresh
  expect(calls.length).toBe(SATMAP_IDS.length);
  const second = await (await get(db).res).json();
  expect(second.omm[52757].EPOCH).toBe('2026-12-16T08:00:00.000000');
  expect(second.fetched).toBeGreaterThan(Date.now() - 60_000);
});

test('a satellite that fails to refresh keeps its previous data', async () => {
  const db = createTestDb();
  await (await get(db).res).json();
  ageEverything(db, 25 * HOUR);
  epoch = '2026-12-16T08:00:00.000000';
  behave = (id) => (id === 52757 ? 'fail' : id === GONE_ID ? 'gone' : 'ok');

  const { res, done } = get(db);
  await res; await done();
  const body = await (await get(db).res).json();
  expect(body.omm[52757].EPOCH).toBe('2026-12-15T10:49:58.253088'); // kept
  expect(body.omm[52756].EPOCH).toBe('2026-12-16T08:00:00.000000'); // refreshed
});

test('Celestrak being down on an empty table serves an empty set, and is not hammered', async () => {
  const db = createTestDb();
  behave = () => 'fail';
  const body = await (await get(db).res).json();
  expect(body).toEqual({ fetched: null, omm: {} }); // the page then falls back
  const attempts = calls.length;
  expect(attempts).toBe(SATMAP_IDS.length);

  await (await get(db).res).json(); // a visitor a moment later
  expect(calls.length).toBe(attempts); // not retried for 15 min
});

test('creates its table when the deployed database does not have it yet', async () => {
  const db = createTestDb();
  db.query('DROP TABLE tles');
  const body = await (await get(db).res).json();
  expect(Object.keys(body.omm)).toHaveLength(SATMAP_IDS.length);
});

test('only satellites on the globe are served', async () => {
  const db = createTestDb();
  await (await get(db).res).json();
  db.query("INSERT INTO tles (norad, omm, fetched_at) VALUES (12345, '{}', ?)", Date.now());
  const body = await (await get(db).res).json();
  expect(body.omm[12345]).toBeUndefined();
});

test('without a database binding it answers 503 instead of throwing', async () => {
  expect((await get(null).res).status).toBe(503);
});

test("the Function's id list matches the globe's SATELLITES list", () => {
  const html = readFileSync(new URL('../../public/satmap.html', import.meta.url), 'utf8');
  const pageIds = [...html.matchAll(/\{\s*id:\s*(\d+),\s*group:/g)].map((m) => Number(m[1]));
  expect([...SATMAP_IDS].sort((a, b) => a - b)).toEqual(pageIds.sort((a, b) => a - b));
});
