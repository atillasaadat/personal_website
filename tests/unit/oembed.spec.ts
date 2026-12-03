import { test, expect } from '@playwright/test';
// @ts-expect-error - plain JS Cloudflare Pages Function, no types
import { onRequestGet, onRequestHead } from '../../functions/oembed.js';

// The oEmbed provider (discovery <link> in Base.astro). Runs only at the edge,
// so it is exercised directly here.
const PAGE = 'https://atillasaadat.com/post/mit-storm-ai-challenge/';
const ctx = (qs: string) => ({ request: new Request(`https://atillasaadat.com/oembed${qs}`) });

test('GET returns the page card as the thumbnail', async () => {
  const res = await onRequestGet(ctx(`?url=${encodeURIComponent(PAGE)}`));
  expect(res.status).toBe(200);
  const body = await res.json();
  expect(body.thumbnail_url).toBe('https://atillasaadat.com/og/post/mit-storm-ai-challenge.png');
  expect(body.type).toBe('link');
});

test('HEAD answers like GET, not 404', async () => {
  // Regression: without onRequestHead, Cloudflare served HEAD from static
  // assets and returned 404, which failed the pre-push link check at random.
  const res = await onRequestHead(ctx(`?url=${encodeURIComponent(PAGE)}`));
  expect(res.status).toBe(200);
  expect(res.headers.get('content-type')).toContain('application/json');
  expect(await res.text()).toBe('');
});

test('rejects a missing or bad url', async () => {
  expect((await onRequestGet(ctx(''))).status).toBe(400);
  expect((await onRequestGet(ctx('?url=not-a-url'))).status).toBe(400);
  expect((await onRequestHead(ctx(''))).status).toBe(400);
});
