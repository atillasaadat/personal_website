import { test, expect, type Page } from '@playwright/test';
import { blockExternals, prep, attachShot } from './_helpers';

// Regression tests for the CV page's PDF.js embed.
//
// Background: the viewer is vendored into public/pdfjs/. It used to be PDF.js's
// *default* build, which Mozilla ships untranspiled and unpolyfilled "for the
// latest browsers"; it died on load in iOS WebKit and left a blank box on
// phones while desktop was fine. Nothing in the old suite noticed, because the
// iframe element itself was present and correctly sized -- it was the app
// inside it that never started. So these tests reach *into* the same-origin
// iframe and assert a page was actually painted.

const CV_PDF = '/files/Atilla_Saadat_CV.pdf';

// Phones and tablets get the pages drawn into the page itself instead of the
// viewer app (src/lib/cv-pages.ts), so the viewer-only tests do not apply there.
const isInline = (page: Page) =>
  page.evaluate(() => matchMedia('(max-width: 720px), (pointer: coarse)').matches);

test.beforeEach(async ({ page }) => {
  await blockExternals(page);
});

test('the PDF.js viewer starts and paints a page', async ({ page }) => {
  await page.goto('/cv', { waitUntil: 'domcontentloaded' });
  await prep(page);

  // cv.astro polls the iframe and publishes the outcome here, so this single
  // assertion covers "the viewer app booted and rendered", not just "an iframe
  // exists". 'failed' means the fallback links took over.
  const viewer = page.locator('[data-cv-viewer]');
  await expect(viewer).toHaveAttribute('data-state', 'ok', { timeout: 20_000 });
  await expect(page.locator('.viewer-fallback')).toBeHidden();
});

test('the rendered PDF page fills the embed rather than collapsing', async ({ page }, testInfo) => {
  await page.goto('/cv', { waitUntil: 'domcontentloaded' });
  await prep(page);
  test.skip(await isInline(page), 'touch devices have no iframe');
  await expect(page.locator('[data-cv-viewer]')).toHaveAttribute('data-state', 'ok', { timeout: 20_000 });

  const frame = page.frameLocator('.viewer iframe');
  const firstPage = frame.locator('#viewer .page').first();
  await expect(firstPage).toBeVisible();

  const iframeBox = (await page.locator('.viewer iframe').boundingBox())!;
  const pageBox = (await firstPage.boundingBox())!;

  // A phone-sized embed still has to be tall enough to read in, and the PDF
  // page has to actually use the width it is given (a collapsed or 1px-wide
  // page is the shape the iOS failure took).
  expect(iframeBox.height, 'the embed is too short to read the CV in').toBeGreaterThan(320);
  expect(pageBox.width, 'the rendered PDF page does not fill the embed').toBeGreaterThan(
    iframeBox.width * 0.5,
  );
  expect(pageBox.height).toBeGreaterThan(200);

  await attachShot(page, testInfo, `cv-${testInfo.project.name}`);
});

test('on a touch device the CV pages are part of the page, sharp enough to zoom', async ({ page }, testInfo) => {
  await page.goto('/cv', { waitUntil: 'domcontentloaded' });
  await prep(page);
  test.skip(!(await isInline(page)), 'desktop uses the PDF.js viewer');
  await expect(page.locator('[data-cv-viewer]')).toHaveAttribute('data-state', 'ok', { timeout: 20_000 });

  // The viewer app must not load as well: it is what made zooming bad.
  await expect(page.locator('.viewer iframe')).toBeHidden();
  expect(await page.locator('.viewer iframe').getAttribute('src')).toBeNull();

  const first = page.locator('.cv-page').first();
  const m = await first.evaluate((el) => {
    const c = el.querySelector('canvas')!;
    const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, Math.round(c.height / 3));
    let dark = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i] < 100) dark++;
    return { px: c.width, css: el.clientWidth, win: document.documentElement.clientWidth, dark };
  });
  expect(m.dark, 'page 1 was drawn blank').toBeGreaterThan(500);
  expect(m.px, 'too few pixels to stay readable when zoomed in').toBeGreaterThanOrEqual(2000);
  if (m.win <= 720) expect(m.css, 'the CV should use the full width of a phone').toBe(m.win);

  // Later pages are drawn as they are reached, not during load (that blocked the
  // main thread for ~0.8 s on a phone), and the links stay tappable.
  const last = page.locator('.cv-page').last();
  await expect(last.locator('canvas')).toHaveCount(0);
  await last.scrollIntoViewIfNeeded();
  await expect(last.locator('canvas')).toHaveCount(1, { timeout: 20_000 });
  await expect(first.locator('a[href^="mailto:"]').first()).toBeAttached();
  await attachShot(page, testInfo, `cv-inline-${testInfo.project.name}`);
});

test('the viewer loads every subresource it asks for', async ({ page }) => {
  // The vendored viewer is a hand-trimmed copy of the PDF.js dist, so it is
  // easy to leave out a directory it fetches at runtime. That has already
  // happened twice: web/wasm/ (every CV view logged a WebAssembly
  // CompileError) and web/iccs/ (colour profile missing, CMYK fell back).
  // Both only surfaced by chance. Fail the build instead.
  const failures: string[] = [];
  page.on('response', (r) => {
    if (r.status() >= 400) failures.push(`${r.status()} ${r.url()}`);
  });

  await page.goto('/cv', { waitUntil: 'domcontentloaded' });
  await prep(page);
  await expect(page.locator('[data-cv-viewer]')).toHaveAttribute('data-state', 'ok', { timeout: 20_000 });
  await page.waitForTimeout(1000); // let on-demand fetches (wasm, icc) settle

  expect(failures, `the CV page requested resources that 404'd: ${failures.join(', ')}`).toEqual([]);
});

test('the outline sidebar stays closed so it cannot cover the CV', async ({ page }) => {
  // #pagemode=none in the viewer URL. PDF.js opens its outline panel on every
  // load, and below 840px that panel is an overlay, not a column, so it covered
  // half the CV on a phone (and cost eight layout shifts on desktop).
  await page.goto('/cv', { waitUntil: 'domcontentloaded' });
  await prep(page);
  test.skip(await isInline(page), 'touch devices have no iframe');
  await expect(page.locator('[data-cv-viewer]')).toHaveAttribute('data-state', 'ok', { timeout: 20_000 });

  const outerContainer = page.frameLocator('.viewer iframe').locator('#outerContainer');
  await expect(outerContainer).not.toHaveClass(/sidebarOpen/);
});

test('the download and open links point at the CV PDF', async ({ page }) => {
  await page.goto('/cv', { waitUntil: 'domcontentloaded' });
  await prep(page);

  // The download link is also what the analytics beacon counts as a CV
  // download, and the fallback panel reuses both.
  await expect(page.locator(`.section-head a[href="${CV_PDF}"][download]`)).toBeVisible();
  await expect(page.locator(`.section-head a[href="${CV_PDF}"][target="_blank"]`)).toBeVisible();
  await expect(page.locator(`.viewer-fallback a[href="${CV_PDF}"]`)).toHaveCount(2);
});

test('a viewer that cannot start falls back to plain links', async ({ page }, testInfo) => {
  // The safety net itself. One viewport is enough: it is engine behaviour, not
  // layout, and it has to wait out the give-up timer in cv.astro.
  test.skip(testInfo.project.name !== 'mobile', 'engine behaviour, not layout');
  test.setTimeout(60_000);

  // Simulate the old iOS failure: the viewer's main bundle never arrives, so
  // PDF.js never boots and the iframe stays empty.
  await page.route('**/pdfjs/build/pdf.mjs', (route) => route.abort());
  await page.goto('/cv', { waitUntil: 'domcontentloaded' });
  await prep(page);

  const viewer = page.locator('[data-cv-viewer]');
  await expect(viewer).toHaveAttribute('data-state', 'failed', { timeout: 30_000 });

  // The reader must still end up with a usable CV, not an empty box.
  const fallback = page.locator('.viewer-fallback');
  await expect(fallback).toBeVisible();
  await expect(fallback.locator(`a[href="${CV_PDF}"]`).first()).toBeVisible();
  await expect(page.locator('.viewer iframe')).toBeHidden();
});
