import { test, expect } from '@playwright/test';
import { blockExternals, prep } from './_helpers';

// A click on a post video's picture must play it, and a second click pause it,
// on every engine. Chromium only responds to the control-bar play button, so
// clicking the picture of a post video did nothing in Chrome;
// clickToPlayVideos() in Post.astro fixes that without double-toggling in
// Firefox/Safari, which do it natively. Uses a click-to-play (non-autoplay)
// post video served from the site itself.
const POST = '/post/adcs-fault-detection-and-isolation-with-ensemble-machine-learning-techniques';

test('clicking the middle of a post video plays it, and again pauses it', async ({ page, browserName }, testInfo) => {
  // Firefox with a touch screen treats a tap on a video as "show the
  // controls" (as Firefox for Android does), sometimes before playing: the
  // browser's own design, not something the site overrides.
  test.skip(browserName === 'firefox' && !!testInfo.project.use.hasTouch, 'touch Firefox: tap reveals controls by design');
  await blockExternals(page);
  await page.goto(POST, { waitUntil: 'domcontentloaded' });
  await prep(page);

  const v = page.locator('.post-body video[controls]:not([data-autoplay])').first();
  await v.scrollIntoViewIfNeeded();
  // The helper is installed only in desktop Chromium; elsewhere the browser's
  // own click-to-play is what is being tested.
  if (browserName === 'chromium') await expect(v).toHaveAttribute('data-click-to-play', '1');
  else await expect(v).not.toHaveAttribute('data-click-to-play', '1');
  const box = (await v.boundingBox())!;
  const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };

  await page.mouse.click(centre.x, centre.y);
  await expect.poll(() => v.evaluate((el: HTMLVideoElement) => !el.paused), { message: 'a click on the picture should play the video' }).toBe(true);

  await page.waitForTimeout(400);
  await page.mouse.click(centre.x, centre.y);
  await expect.poll(() => v.evaluate((el: HTMLVideoElement) => el.paused), { message: 'a second click should pause it' }).toBe(true);
});
