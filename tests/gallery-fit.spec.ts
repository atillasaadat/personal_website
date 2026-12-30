import { test, expect } from '@playwright/test';
import { readdirSync } from 'node:fs';
import { blockExternals, prep } from './_helpers';

// Photos must fit inside their gallery frame, uncropped, on every engine.
//
// Until Dec 2026 the post galleries sized the photo with max-height: 100%
// against a frame whose height came from aspect-ratio. WebKit ignores that, so
// every iPhone browser cut the top and bottom off most photos while Chromium
// and Firefox looked right.
const POSTS = readdirSync('src/content/posts')
  .filter((f) => f.endsWith('.md'))
  .map((f) => `/post/${f.replace(/\.md$/, '')}`);

for (const path of ['/about', '/research', ...POSTS]) {
  test(`gallery photos fit their frame: ${path}`, async ({ page }) => {
    await blockExternals(page);
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await prep(page);

    const stages = await page.locator('.gallery-stage, .ag-stage').evaluateAll((els) =>
      els.map((s) => {
        const img = s.querySelector('img')!;
        const a = s.getBoundingClientRect();
        const b = img.getBoundingClientRect();
        return {
          inside: b.top >= a.top - 1 && b.bottom <= a.bottom + 1 && b.left >= a.left - 1 && b.right <= a.right + 1,
          fit: getComputedStyle(img).objectFit,
          tall: a.height > window.innerHeight,
        };
      }),
    );
    for (const s of stages) expect(s).toEqual({ inside: true, fit: 'contain', tall: false });
  });
}

test('nothing scrolls sideways on the narrowest phone (320px)', async ({ page }, testInfo) => {
  test.skip(!['mobile-small', 'mobile-safari'].includes(testInfo.project.name), 'one phone per engine');
  await page.setViewportSize({ width: 320, height: 568 });
  await blockExternals(page);
  for (const path of ['/', '/about', '/research', '/cv', '/404', POSTS[0]]) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await prep(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(320);
  }
});
