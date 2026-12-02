import { test, expect } from '@playwright/test';
import { blockExternals, prep } from './_helpers';

// Third-party embeds (LinkedIn, X, YouTube, Google Slides) are shipped with
// data-src instead of src (deferEmbeds in src/lib/img-size.mjs) and given their
// src by the post layout script once they come within about a screen of the
// viewport. Before this, the Varda post's LinkedIn embeds blocked the main
// thread for ~1.5 s on a phone and the CryoRoute Slides deck downloaded ~21 MB
// on page open. The embeds must still appear on their own as the reader
// scrolls: a reader never has to press anything to see one (see CLAUDE.md).
const EMBED_POSTS = [
  '/post/gnc-engineer-varda-space',
  '/post/cryoroute-globally-optimized-naval-routes-in-north-arctic-ocean',
];

for (const path of EMBED_POSTS) {
  test(`${path}: embeds wait for scroll, then load on their own`, async ({ page }) => {
    await blockExternals(page);
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await prep(page);
    await page.waitForTimeout(800);

    const frames = page.locator('.post-body iframe');
    const total = await frames.count();
    expect(total, 'expected embeds on this post').toBeGreaterThan(0);

    // At page open, no embed more than ~2 screens below the fold has a src.
    const early = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLIFrameElement>('.post-body iframe'))
        .filter((f) => f.getBoundingClientRect().top > window.innerHeight * 2.5 && f.getAttribute('src'))
        .map((f) => f.title),
    );
    expect(early, 'embeds far below the fold loaded at page open').toEqual([]);

    // Scrolling each one into view gives it its src, with no click.
    for (let i = 0; i < total; i++) {
      await frames.nth(i).scrollIntoViewIfNeeded();
      await expect(frames.nth(i), `embed ${i} never loaded after scrolling to it`).toHaveAttribute('src', /^https:\/\//);
    }
    await expect(page.locator('.post-body iframe[data-src]')).toHaveCount(0);
  });
}
