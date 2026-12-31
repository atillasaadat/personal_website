import { test, expect, type Page, type Locator } from '@playwright/test';
import { blockExternals } from './_helpers';

// Swiping between gallery photos (src/lib/swipe.ts), on the gallery itself and
// in the expanded viewer.

const POST = '/post/masc-thesis-ch-1-adcs-testing-optimizations';

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.startsWith('desktop'), 'touch screens only');
  await blockExternals(page);
});

// Not the shared prep(): it switches CSS animations off, and the /about
// slideshow is clocked by its progress ring's animation.
const ready = (page: Page) => page.evaluate(() => document.fonts.ready.then(() => {}));

/** Drag one finger by (dx, dy) from the middle of `target`. */
async function drag(page: Page, target: Locator, dx: number, dy = 0) {
  const b = (await target.boundingBox())!;
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  const at = (i: number) => ({ x: x + (dx * i) / 8, y: y + (dy * i) / 8 });
  if (page.context().browser()!.browserType().name() === 'chromium') {
    // Real touch input, so the browser's own scrolling takes part.
    const cdp = await page.context().newCDPSession(page);
    const send = (type: string, touchPoints: object[]) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints } as never);
    await send('touchStart', [at(0)]);
    for (let i = 1; i <= 8; i++) { await send('touchMove', [at(i)]); await page.waitForTimeout(16); }
    await send('touchEnd', []);
    return;
  }
  await target.evaluate(async (el, pts) => {
    const fire = (type: string, p?: { x: number; y: number }) => {
      const e = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperty(e, 'touches', { value: p ? [{ clientX: p.x, clientY: p.y }] : [] });
      el.dispatchEvent(e);
    };
    fire('touchstart', pts[0]);
    for (const p of pts.slice(1)) { fire('touchmove', p); await new Promise((r) => setTimeout(r, 16)); }
    fire('touchend');
  }, Array.from({ length: 9 }, (_, i) => at(i)));
}

/** Nothing left over from a swipe: one image in the frame, back in its place. */
async function settled(stage: Locator, main: string) {
  await expect(stage.locator('img[aria-hidden]')).toHaveCount(0);
  await expect(stage.locator(main)).toHaveCSS('transform', 'none');
  await expect(stage.locator(main)).toHaveCSS('visibility', 'visible');
}

for (const g of [
  { name: 'post gallery', url: POST, stage: '.gallery-stage', main: '.gallery-img', count: '.gallery .gi', root: '.gallery', playing: /(^| )playing/ },
  { name: '/about gallery', url: '/about', stage: '.ag-stage', main: '.ag-main', count: '.ag-cur', root: '.ag', playing: /is-playing/ },
]) {
  test(`${g.name}: swiping loops both ways and the slideshow carries on`, async ({ page }) => {
    await page.goto(g.url, { waitUntil: 'domcontentloaded' });
    await ready(page);
    const stage = page.locator(g.stage).first();
    const count = page.locator(g.count).first();
    const root = page.locator(g.root).first();
    await stage.scrollIntoViewIfNeeded();
    const total = await root.locator('.gallery-thumb, .ag-thumb').count();

    // Start from a known photo; choosing a thumbnail stops the slideshow.
    await root.locator('.gallery-thumb, .ag-thumb').first().click();
    await stage.scrollIntoViewIfNeeded();
    await expect(count).toHaveText('1');
    await drag(page, stage, 150); // right: back past the first
    await expect(count).toHaveText(String(total));
    await settled(stage, g.main);
    await expect(root, 'a stopped slideshow must stay stopped').not.toHaveClass(g.playing);
    await drag(page, stage, -150); // left: on past the last
    await expect(count).toHaveText('1');
    await settled(stage, g.main);

    await expect(page.locator('#lightbox[open]'), 'a swipe is not a tap').toHaveCount(0);

    const canPlay = await page.evaluate(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (canPlay) {
      await root.locator('.gallery-toggle, .ag-toggle').click();
      await stage.scrollIntoViewIfNeeded();
      await drag(page, stage, -150);
      await expect(count).toHaveText('2');
      await expect(root).toHaveClass(g.playing);
      await expect(count).toHaveText(total > 2 ? '3' : '1', { timeout: 8000 });
    }
  });
}

test('a tiny drag springs back, and a vertical one is left to the page', async ({ page }, testInfo) => {
  await page.goto('/about', { waitUntil: 'domcontentloaded' });
  await ready(page);
  const stage = page.locator('.ag-stage');
  await page.locator('.ag-thumb').first().click();
  await stage.scrollIntoViewIfNeeded();
  await drag(page, stage, 5, -160);
  await expect(page.locator('.ag-cur')).toHaveText('1');
  await settled(stage, '.ag-main');
  if (testInfo.project.name.startsWith('mobile') && page.context().browser()!.browserType().name() === 'chromium') {
    expect(await page.evaluate(() => scrollY), 'the page did not scroll').toBeGreaterThan(50);
  }
});

test('tap to focus, swipe through the set, tap outside to return to that photo', async ({ page }) => {
  await page.goto(POST, { waitUntil: 'domcontentloaded' });
  await ready(page);
  await page.locator('.gallery-thumb').first().click();
  await page.locator('.gallery-img').first().tap();
  const dlg = page.locator('#lightbox');
  await expect(dlg).toBeVisible();
  const total = await page.locator('.gallery').first().locator('.gallery-thumb').count();
  const hint = page.locator('.lightbox-hint');
  await expect(hint).toContainText(`1 / ${total}`);

  await drag(page, page.locator('.lightbox-scroll'), 150);
  await expect(hint).toContainText(`${total} / ${total}`);
  await settled(dlg, '.lightbox-img');
  await drag(page, page.locator('.lightbox-scroll'), -150);
  await expect(hint).toContainText(`1 / ${total}`);
  await settled(dlg, '.lightbox-img');
  await drag(page, page.locator('.lightbox-scroll'), -150);
  await expect(hint).toContainText(`2 / ${total}`);
  await settled(dlg, '.lightbox-img');
  await expect(dlg, 'a swipe must not close the viewer').toBeVisible();

  await page.waitForTimeout(400); // past the "that was a swipe" window
  const v = page.viewportSize()!;
  await page.touchscreen.tap(v.width / 2, 12); // the dark surround
  await expect(dlg).toBeHidden();
  await expect(page.locator('.gallery .gi').first()).toHaveText('2');
});
