import { test, expect } from '@playwright/test';
import { blockExternals, prep } from './_helpers';

// Responsive post images (src/lib/img-size.mjs + src/lib/srcset-build.mjs):
// large post images carry a srcset of WebP copies so a phone downloads a
// phone-sized file, while `src` stays the full-resolution original that the
// image viewer opens. These guard the three ways that can go wrong: a copy
// that was referenced but never generated, the page silently falling back to
// the original everywhere, and the viewer opening the small copy instead of
// the original.

test.beforeEach(async ({ page }) => {
  await blockExternals(page);
});

const FLOAT_POST = '/post/cryoroute-globally-optimized-naval-routes-in-north-arctic-ocean';
const GALLERY_POST = '/post/masc-thesis-ch-1-adcs-testing-optimizations';

test('every srcset copy a post references exists', async ({ page, request }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'checks build output; once is enough');
  const urls = new Set<string>();
  for (const path of [FLOAT_POST, GALLERY_POST, '/post/gnc-engineer-varda-space', '/post/mit-storm-ai-challenge']) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    const sets = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img[srcset]')).map((i) => i.getAttribute('srcset')!),
    );
    for (const s of sets) for (const c of s.split(',')) urls.add(c.trim().split(/\s+/)[0]);
  }
  expect(urls.size, 'expected responsive copies on these posts').toBeGreaterThan(4);
  for (const u of urls) {
    const r = await request.get(u);
    expect(r.status(), `${u} is referenced by a srcset but missing`).toBe(200);
  }
});

test('a phone gets a copy, and the viewer opens the original', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.startsWith('desktop'), 'phone/tablet behaviour');
  await page.goto(FLOAT_POST, { waitUntil: 'domcontentloaded' });
  await prep(page);
  const img = page.locator('.post-body figure.figure-float img').first();
  await expect(img).toHaveAttribute('srcset', /\/_img\//);
  await img.evaluate((el: HTMLImageElement) => el.decode().catch(() => {}));
  // The browser picks by rendered width x pixel ratio. On a 3x iPhone the
  // 800px copy is too small for a ~350px-wide image, so the original is the
  // right pick there; whenever some copy is big enough, it must not download
  // the original.
  const { current, need, copies } = await img.evaluate((el: HTMLImageElement) => ({
    current: el.currentSrc,
    need: el.getBoundingClientRect().width * devicePixelRatio,
    copies: el.getAttribute('srcset')!.split(',').map((c) => c.trim().split(/\s+/))
      .filter(([u]) => u.includes('/_img/')).map(([, w]) => parseInt(w)),
  }));
  if (copies.some((w) => w >= need)) {
    expect(current, `a ${Math.round(need)}px slot should get a resized copy`).toContain('/_img/');
  }

  await img.click();
  const shown = page.locator('#lightbox .lightbox-img');
  await expect(shown).toHaveAttribute('src', /\/media\/.+\.jpg$/);
});

test('a gallery keeps srcset in step with the image on show', async ({ page }) => {
  await page.goto(GALLERY_POST, { waitUntil: 'domcontentloaded' });
  await prep(page);
  const stage = page.locator('.post-body .gallery-img').first();
  await expect(stage).toBeVisible();
  // Pause the slideshow so the stage only changes when the test says so.
  await page.locator('.gallery-toggle').first().click();

  const pair = () =>
    stage.evaluate((el: HTMLImageElement) => ({ src: el.getAttribute('src')!, srcset: el.getAttribute('srcset') || '' }));
  const check = (p: { src: string; srcset: string }) => {
    if (!p.srcset) return; // small originals carry no copies
    const base = p.src.split('/').pop()!;
    for (const c of p.srcset.split(',')) {
      expect(c, `srcset of the stage image does not belong to ${base}`).toContain(base);
    }
  };
  check(await pair());
  await page.locator('.gallery-thumb').nth(1).click();
  const second = await pair();
  check(second);

  // Thumbnails use the smallest copy, not the full photo.
  const thumbs = await page.locator('.gallery-thumb img').evaluateAll((els) => els.map((e) => e.getAttribute('src')!));
  expect(thumbs.some((t) => t.includes('/_img/')), 'gallery thumbnails should use the small copies').toBe(true);
});
