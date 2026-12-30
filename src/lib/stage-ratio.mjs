// The width/height ratio of a gallery's frame on a phone: the average shape of
// its images (geometric mean, so 3:4 and 4:3 average to square), which leaves the
// least empty space around a mix of portrait and landscape. Clamped so a very tall image cannot push the
// caption and thumbnails off the screen, nor a very wide one make a sliver.
/** @param {{ w?: string | number, h?: string | number }[]} images */
export function stageRatio(images) {
  const r = images
    .map((im) => Number(im.w) / Number(im.h))
    .filter((x) => Number.isFinite(x) && x > 0);
  const mean = r.length ? Math.exp(r.reduce((sum, x) => sum + Math.log(x), 0) / r.length) : 4 / 3;
  return Math.round(Math.min(Math.max(mean, 0.8), 1.78) * 1000) / 1000;
}
