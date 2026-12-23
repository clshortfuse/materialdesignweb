/** Normalize explicit image exclusions to integer CSS-pixel rectangles. */
export function normalizeMasks(masks, width, height) {
  return (masks ?? []).map((mask) => {
    const { x, y, reason } = mask;
    const right = mask.width === undefined ? mask.right : x + mask.width;
    const bottom = mask.height === undefined ? mask.bottom : y + mask.height;
    if (![x, y, right, bottom].every((value) => Number.isInteger(value))
      || x < 0 || y < 0 || right > width || bottom > height || right <= x || bottom <= y
      || typeof reason !== 'string' || !reason.trim()) {
      throw new Error(`Invalid exclusion rectangle: ${JSON.stringify(mask)}`);
    }
    return { x, y, width: right - x, height: bottom - y, reason };
  });
}

/** Replace excluded pixels in both inputs; return an overlap-aware pixel mask. */
export function maskPixels(first, second, width, height, masks) {
  const excluded = new Uint8Array(width * height);
  for (const { x, y, width: w, height: h } of masks) {
    for (let row = y; row < y + h; row++) {
      for (let column = x; column < x + w; column++) {
        const index = row * width + column;
        excluded[index] = 1;
        const offset = index * 4;
        first.set([255, 255, 255, 255], offset);
        second.set([255, 255, 255, 255], offset);
      }
    }
  }
  return excluded;
}
