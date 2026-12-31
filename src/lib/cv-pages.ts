// The CV on phones and tablets: each PDF page drawn onto a canvas in the page
// itself, so the browser's own pinch zoom works on it as on any photo.
//
// The PDF.js viewer app (what desktop gets, in an iframe) zooms in JavaScript.
// Inside an iframe on a phone it takes the pinch centre from screen coordinates,
// so the CV slid out from under the fingers; it also stayed blurry until it
// redrew, and its toolbar took a row of an already short box.

export const INLINE_QUERY = '(max-width: 720px), (pointer: coarse)';

const PDFJS = '/pdfjs';
// Pixels across one page. About 235 dpi on Letter paper: still sharp when a
// phone is zoomed in, and 5.2 MP a page, inside iOS's canvas limits.
const PAGE_PX = 2000;

const abs = (path: string) => new URL(path, location.origin).href;

/** Draws the PDF named by `root.dataset.pdf`. Resolves once page 1 is painted. */
export async function renderCvPages(root: HTMLElement) {
  // A variable, so the bundler leaves the vendored file in public/ alone.
  const entry = abs(`${PDFJS}/build/pdf.mjs`);
  const pdfjs = await import(/* @vite-ignore */ entry);
  pdfjs.GlobalWorkerOptions.workerSrc = abs(`${PDFJS}/build/pdf.worker.mjs`);
  const pdf = await pdfjs.getDocument({
    url: abs(root.dataset.pdf!),
    wasmUrl: abs(`${PDFJS}/web/wasm/`),
    iccUrl: abs(`${PDFJS}/web/iccs/`),
    standardFontDataUrl: abs(`${PDFJS}/web/standard_fonts/`),
  }).promise;

  const boxes: HTMLElement[] = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const box = n === 1 ? root.querySelector<HTMLElement>('.cv-page')! : document.createElement('div');
    box.className = 'cv-page';
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', `CV page ${n} of ${pdf.numPages}`);
    if (n > 1) root.appendChild(box);
    boxes.push(box);
  }

  const draw = async (n: number) => {
    const box = boxes[n - 1];
    const page = await pdf.getPage(n);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: PAGE_PX / base.width });
    box.style.aspectRatio = `${base.width} / ${base.height}`;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    await page.render({ canvas, viewport }).promise;
    box.replaceChildren(canvas, ...(await links(page, base)));
  };

  await draw(1);
  // Then only what is on screen, so opening the page costs a page or two of
  // drawing (drawing ahead during load put /cv over the Lighthouse blocking-time
  // budget). The first sign of reading on,
  // a touch or a scroll, widens that to a screen and a half ahead.
  const drawWithin = (rootMargin: string) => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        const box = e.target as HTMLElement;
        if (box.dataset.drawn) continue;
        box.dataset.drawn = '';
        draw(boxes.indexOf(box) + 1).catch(() => {});
      }
    }, { rootMargin });
    boxes.slice(1).forEach((b) => io.observe(b));
    return io;
  };
  const onScreen = drawWithin('0px');
  const readOn = new AbortController();
  for (const type of ['scroll', 'touchstart']) {
    addEventListener(type, () => {
      readOn.abort();
      onScreen.disconnect();
      drawWithin('150% 0px');
    }, { passive: true, signal: readOn.signal });
  }
}

// The PDF's own links, laid over the drawing so they can be tapped. Out of the
// tab order and the accessibility tree: they have no text of their own, and the
// PDF linked above the pages is the accessible version.
async function links(page: any, base: any) {
  const out: HTMLAnchorElement[] = [];
  for (const a of await page.getAnnotations()) {
    if (a.subtype !== 'Link' || !a.url) continue;
    const [x1, y1] = base.convertToViewportPoint(a.rect[0], a.rect[1]);
    const [x2, y2] = base.convertToViewportPoint(a.rect[2], a.rect[3]);
    const el = document.createElement('a');
    el.href = a.url;
    if (!a.url.startsWith('mailto:')) { el.target = '_blank'; el.rel = 'noopener'; }
    el.tabIndex = -1;
    el.setAttribute('aria-hidden', 'true');
    el.style.left = `${(Math.min(x1, x2) / base.width) * 100}%`;
    el.style.top = `${(Math.min(y1, y2) / base.height) * 100}%`;
    el.style.width = `${(Math.abs(x2 - x1) / base.width) * 100}%`;
    el.style.height = `${(Math.abs(y2 - y1) / base.height) * 100}%`;
    out.push(el);
  }
  return out;
}
