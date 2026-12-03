import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { prep } from './_helpers';

// A click on a post video's picture must play it, and a second click pause it,
// on every engine. Chromium only responds to the control-bar play button, so
// the W-7 video (whose poster even has a play triangle drawn in the middle)
// did nothing when clicked in Chrome; clickToPlayVideos() in Post.astro fixes
// that without double-toggling in Firefox/Safari, which do it natively.
// The W-7 video streams from LinkedIn's CDN; a local file stands in for it so
// the test is offline and deterministic.
const STAND_IN = readFileSync('public/media/varda/reentry.mp4');

test('clicking the middle of a post video plays it, and again pauses it', async ({ page }) => {
  await page.route('**/*', (route) => {
    const url = route.request().url();
    const host = new URL(url).host;
    if (host.startsWith('localhost') || host.startsWith('127.0.0.1')) return route.continue();
    if (host === 'dms.licdn.com' && url.includes('/mp4-')) {
      return route.fulfill({ status: 200, contentType: 'video/mp4', body: STAND_IN });
    }
    return route.abort();
  });
  await page.goto('/post/gnc-engineer-varda-space', { waitUntil: 'domcontentloaded' });
  await prep(page);

  const v = page.locator('.post-body video[controls]').first();
  await v.scrollIntoViewIfNeeded();
  await expect(v).toHaveAttribute('data-click-to-play', '1');
  const box = (await v.boundingBox())!;
  const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };

  await page.mouse.click(centre.x, centre.y);
  await expect.poll(() => v.evaluate((el: HTMLVideoElement) => !el.paused), { message: 'a click on the picture should play the video' }).toBe(true);

  await page.waitForTimeout(400);
  await page.mouse.click(centre.x, centre.y);
  await expect.poll(() => v.evaluate((el: HTMLVideoElement) => el.paused), { message: 'a second click should pause it' }).toBe(true);
});
