// Swipe between the images of a set on a touch screen: the photo follows the
// finger with its neighbour beside it, then settles on one or the other. Used
// by both gallery stages (Post.astro, AutoGallery.astro) and by the expanded
// viewer (lightbox.ts), so swiping feels the same everywhere.
//
// Touch events, not pointer events with `touch-action: pan-y`: that would also
// stop a reader who has pinch-zoomed the page from panning across a photo.

export interface SwipeImage {
  src: string;
  srcset?: string;
  sizes?: string;
}

export interface SwipeOptions {
  /** The image on show. It is moved, and `go` is expected to change its src. */
  main: HTMLImageElement;
  /** The box the image is fitted into; the neighbour gets the same box. */
  box: HTMLElement;
  /** Where the neighbour is added. Must be positioned and clip its overflow. */
  parent: HTMLElement;
  /** How `main` fits its box. */
  fit?: 'contain' | 'scale-down';
  /** The image `delta` steps away (-1 or 1), wrapping at the ends. */
  neighbour: (delta: number) => SwipeImage | null;
  /** Show the image `delta` steps away, at once and without an effect. */
  go: (delta: number) => void;
  /** Return false to leave the touch alone (a zoomed image, say). */
  enabled?: () => boolean;
  onStart?: () => void;
  onEnd?: () => void;
}

const SLOP = 6; // px before a touch counts as a swipe or a scroll
const GAP = 16; // px between the two photos
const SETTLE_MS = 220;

export function bindSwipe(surface: HTMLElement, o: SwipeOptions) {
  const { main, box, parent } = o;
  let state: 'idle' | 'pending' | 'drag' | 'settle' = 'idle';
  let x0 = 0, y0 = 0, dx = 0, width = 1;
  let lastX = 0, lastT = 0, speed = 0;
  let ghost: HTMLImageElement | null = null;
  let side = 0; // which neighbour the ghost is: -1 previous, 1 next
  let finish: (() => void) | null = null;
  let swipedAt = -Infinity;

  const dropGhost = () => { ghost?.remove(); ghost = null; side = 0; };

  function setGhost(delta: number) {
    if (side === delta) return;
    dropGhost();
    const im = o.neighbour(delta);
    if (!im) return;
    side = delta;
    ghost = document.createElement('img');
    ghost.alt = '';
    ghost.setAttribute('aria-hidden', 'true');
    // srcset first: while it is set, the browser ignores src.
    if (im.srcset) { ghost.sizes = im.sizes || ''; ghost.srcset = im.srcset; }
    ghost.src = im.src;
    const b = box.getBoundingClientRect();
    const p = parent.getBoundingClientRect();
    const cs = getComputedStyle(box);
    const pad = (s: string) => parseFloat(cs.getPropertyValue(`padding-${s}`)) || 0;
    Object.assign(ghost.style, {
      position: 'absolute',
      left: `${b.left - p.left - parent.clientLeft + box.clientLeft + pad('left')}px`,
      top: `${b.top - p.top - parent.clientTop + box.clientTop + pad('top')}px`,
      width: `${box.clientWidth - pad('left') - pad('right')}px`,
      height: `${box.clientHeight - pad('top') - pad('bottom')}px`,
      maxWidth: 'none',
      maxHeight: 'none',
      margin: '0',
      border: '0',
      borderRadius: '0',
      objectFit: o.fit ?? 'contain',
      pointerEvents: 'none',
    });
    parent.prepend(ghost); // under any arrows or counter on the frame
  }

  function place(x: number, animate = false) {
    const t = animate ? `transform ${SETTLE_MS}ms ease-out` : 'none';
    main.style.transition = t;
    main.style.transform = `translateX(${x}px)`;
    if (!ghost) return;
    ghost.style.transition = t;
    ghost.style.transform = `translateX(${x + side * (width + GAP)}px)`;
  }

  function settle(delta: number) {
    state = 'settle';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) {
      if (ghost) void ghost.offsetWidth; // start the transition from here
      place(-delta * (width + GAP), true);
    }
    const timer = window.setTimeout(() => finish?.(), reduce ? 0 : SETTLE_MS);
    finish = () => {
      clearTimeout(timer);
      finish = null;
      state = 'idle';
      main.style.transition = main.style.transform = '';
      if (delta && ghost) {
        // The neighbour stands in until the real image has the new picture, so
        // the old one never flashes back.
        const standIn = ghost;
        standIn.style.transition = standIn.style.transform = 'none';
        main.style.visibility = 'hidden';
        o.go(delta);
        const done = () => {
          if (ghost !== standIn) return; // another swipe has taken over
          main.style.visibility = '';
          dropGhost();
        };
        main.decode().then(done, done);
      } else {
        dropGhost();
      }
      surface.classList.remove('swiping');
      o.onEnd?.();
    };
  }

  surface.addEventListener('touchstart', (e) => {
    if (e.touches.length > 1) {
      if (state === 'drag') settle(0);
      else if (state === 'pending') state = 'idle';
      return;
    }
    finish?.(); // a quick second swipe should not wait for the first to land
    if ((window.visualViewport?.scale ?? 1) > 1.01) return; // panning a zoomed page
    if (o.enabled && !o.enabled()) return;
    state = 'pending';
    x0 = lastX = e.touches[0].clientX;
    y0 = e.touches[0].clientY;
    lastT = e.timeStamp;
    dx = speed = 0;
  }, { passive: true });

  surface.addEventListener('touchmove', (e) => {
    if (state !== 'pending' && state !== 'drag') return;
    const t = e.touches[0];
    dx = t.clientX - x0;
    if (state === 'pending') {
      const dy = t.clientY - y0;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SLOP) return;
      // Mostly vertical, or already scrolling: the page keeps this touch.
      if (Math.abs(dy) >= Math.abs(dx) || !e.cancelable) { state = 'idle'; return; }
      state = 'drag';
      width = box.clientWidth;
      main.style.visibility = '';
      dropGhost();
      surface.classList.add('swiping');
      o.onStart?.();
    }
    e.preventDefault();
    const dt = e.timeStamp - lastT;
    if (dt > 0) speed = (t.clientX - lastX) / dt;
    lastX = t.clientX;
    lastT = e.timeStamp;
    if (dx) setGhost(dx < 0 ? 1 : -1);
    place(dx);
  }, { passive: false });

  const end = (e: TouchEvent) => {
    if (state === 'pending') state = 'idle';
    if (state !== 'drag') return;
    swipedAt = performance.now();
    const v = e.timeStamp - lastT > 80 ? 0 : speed; // held still before letting go
    const flick = Math.abs(v) > 0.3 && v * dx > 0;
    const far = Math.abs(dx) > Math.min(width * 0.25, 120) && v * dx >= 0;
    settle(e.type === 'touchend' && ghost && (flick || far) ? side : 0);
  };
  surface.addEventListener('touchend', end);
  surface.addEventListener('touchcancel', end);

  // Letting go of a swipe is not a tap: it must not open, zoom or close anything.
  surface.addEventListener('click', (e) => {
    if (performance.now() - swipedAt > 350) return;
    e.stopPropagation();
    e.preventDefault();
  }, true);
}
