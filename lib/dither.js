/*
 * Floyd–Steinberg error-diffusion palette mapping for RGBA frames.
 * Pairs with gifenc's quantize(): palette first, then dithered indexing.
 * A 5-bit-per-channel cache keeps nearest-color lookups fast on full-HD frames.
 */

const CACHE_SIZE = 1 << 15; // 5 bits per channel (32 x 32 x 32)
const DITHER_STRENGTH = 0.85;

function throwIfInvalid(rgba, palette, width, height) {
  if (!(width > 0) || !(height > 0)) throw new Error('Invalid frame size');
  if (!Array.isArray(palette) || palette.length < 1) throw new Error('Palette is empty');
  if (!rgba || rgba.length < width * height * 4) throw new Error('Frame pixel buffer is too small');
}

/**
 * Map every pixel to a palette index using Floyd–Steinberg error diffusion.
 * Input frames are treated as opaque (the extension only feeds opaque screenshots).
 *
 * @param {Uint8Array|Uint8ClampedArray} rgba packed RGBA pixels (width * height * 4)
 * @param {number[][]} palette quantized palette, each entry [r, g, b]
 * @param {number} width
 * @param {number} height
 * @returns {Uint8Array} palette indices, one byte per pixel
 */
export function applyFloydSteinberg(rgba, palette, width, height) {
  throwIfInvalid(rgba, palette, width, height);
  const count = palette.length;

  const pr = new Int32Array(count);
  const pg = new Int32Array(count);
  const pb = new Int32Array(count);
  for (let i = 0; i < count; i += 1) {
    pr[i] = palette[i][0];
    pg[i] = palette[i][1];
    pb[i] = palette[i][2];
  }

  const cache = new Int16Array(CACHE_SIZE);
  cache.fill(-1);

  const out = new Uint8Array(width * height);
  const stride = (width + 2) * 3;
  let cur = new Float32Array(stride);
  let next = new Float32Array(stride);

  const k = DITHER_STRENGTH;
  const wRight = (7 / 16) * k;
  const wBottomLeft = (3 / 16) * k;
  const wBottom = (5 / 16) * k;
  const wBottomRight = (1 / 16) * k;

  for (let y = 0; y < height; y += 1) {
    let p = y * width * 4;
    let o = y * width;
    for (let x = 0; x < width; x += 1, p += 4, o += 1) {
      const e = (x + 1) * 3;

      let r = rgba[p] + cur[e];
      let g = rgba[p + 1] + cur[e + 1];
      let b = rgba[p + 2] + cur[e + 2];
      if (r < 0) r = 0;
      else if (r > 255) r = 255;
      if (g < 0) g = 0;
      else if (g > 255) g = 255;
      if (b < 0) b = 0;
      else if (b > 255) b = 255;

      const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      let idx = cache[key];
      if (idx < 0) {
        // Resolve the nearest palette color for this 5-bit color bucket once.
        const cr = (r & 0xf8) | 4;
        const cg = (g & 0xf8) | 4;
        const cb = (b & 0xf8) | 4;
        let best = 0;
        let bestDist = Infinity;
        for (let i = 0; i < count; i += 1) {
          const dr = cr - pr[i];
          const dg = cg - pg[i];
          const db = cb - pb[i];
          const dist = dr * dr + dg * dg + db * db;
          if (dist < bestDist) {
            bestDist = dist;
            best = i;
            if (dist === 0) break;
          }
        }
        idx = best;
        cache[key] = idx;
      }
      out[o] = idx;

      // Diffuse the quantization error to neighbours.
      const er = r - pr[idx];
      const eg = g - pg[idx];
      const eb = b - pb[idx];

      // right (same row, next pixel)
      cur[e + 3] += er * wRight;
      cur[e + 4] += eg * wRight;
      cur[e + 5] += eb * wRight;
      // next row: bottom-left, bottom, bottom-right
      next[e - 3] += er * wBottomLeft;
      next[e - 2] += eg * wBottomLeft;
      next[e - 1] += eb * wBottomLeft;
      next[e] += er * wBottom;
      next[e + 1] += eg * wBottom;
      next[e + 2] += eb * wBottom;
      next[e + 3] += er * wBottomRight;
      next[e + 4] += eg * wBottomRight;
      next[e + 5] += eb * wBottomRight;
    }
    const swap = cur;
    cur = next;
    next = swap;
    next.fill(0);
  }

  return out;
}
