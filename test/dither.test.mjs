import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { quantize, applyPalette } from '../vendor/gifenc.esm.js';
import { applyFloydSteinberg } from '../lib/dither.js';
import { GifStreamEncoder } from '../lib/gif-stream.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

function grayGradient(w, h) {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const v = Math.round((x / (w - 1)) * 255);
      const i = (y * w + x) * 4;
      rgba[i] = v;
      rgba[i + 1] = v;
      rgba[i + 2] = v;
      rgba[i + 3] = 255;
    }
  }
  return rgba;
}

/**
 * Dithering trades per-pixel error for much smaller local-average error, so measure
 * the mean error of 16px windows against the ideal gradient instead of single pixels.
 */
function localAverageError(index, palette, w, h, win = 16) {
  let total = 0;
  let windows = 0;
  for (let y = 0; y < h; y += 1) {
    for (let x0 = 0; x0 < w; x0 += win) {
      const x1 = Math.min(w, x0 + win);
      let sumOut = 0;
      let sumIdeal = 0;
      let n = 0;
      for (let x = x0; x < x1; x += 1, n += 1) {
        const c = palette[index[y * w + x]];
        sumOut += (c[0] + c[1] + c[2]) / 3;
        sumIdeal += (x / (w - 1)) * 255;
      }
      total += Math.abs(sumOut / n - sumIdeal / n);
      windows += 1;
    }
  }
  return total / windows;
}

function rowTransitions(index, w, y) {
  let changes = 0;
  for (let x = 1; x < w; x += 1) {
    if (index[y * w + x] !== index[y * w + x - 1]) changes += 1;
  }
  return changes;
}

test('Floyd–Steinberg dithering smooths gradients compared with plain palette mapping', () => {
  const W = 128;
  const H = 48;
  const rgba = grayGradient(W, H);
  const palette = quantize(rgba, 16, { format: 'rgb565' });
  assert.ok(palette.length > 2 && palette.length <= 16);

  const plain = applyPalette(rgba, palette, 'rgb565');
  const dithered = applyFloydSteinberg(rgba, palette, W, H);

  assert.ok(plain instanceof Uint8Array);
  assert.ok(dithered instanceof Uint8Array);
  assert.equal(dithered.length, W * H);
  assert.ok(dithered.every((v) => v < palette.length));

  const plainErr = localAverageError(plain, palette, W, H);
  const ditherErr = localAverageError(dithered, palette, W, H);
  assert.ok(
    ditherErr < plainErr * 0.5,
    `local-average dither error ${ditherErr} should be well below plain ${plainErr}`
  );
  assert.ok(ditherErr < 1.5, `dither local-average error ${ditherErr} should be under 1.5 levels`);

  const plainChanges = rowTransitions(plain, W, H >> 1);
  const ditherChanges = rowTransitions(dithered, W, H >> 1);
  assert.ok(ditherChanges > plainChanges * 3, `dither mixes neighbours (${ditherChanges} vs ${plainChanges})`);
  assert.ok(ditherChanges > 40);
});

test('dithering handles multi-color images, edges and invalid input', () => {
  const W = 64;
  const H = 40;
  const rgba = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const i = (y * W + x) * 4;
      rgba[i] = Math.round((x / (W - 1)) * 255);
      rgba[i + 1] = Math.round((y / (H - 1)) * 255);
      rgba[i + 2] = 128;
      rgba[i + 3] = 255;
    }
  }
  const palette = quantize(rgba, 32, { format: 'rgb565' });
  const index = applyFloydSteinberg(rgba, palette, W, H);
  assert.equal(index.length, W * H);
  assert.ok(index.every((v) => v >= 0 && v < palette.length));
  // Corners and last column must be mapped (no out-of-bounds).
  for (const pos of [0, W - 1, (H - 1) * W, W * H - 1]) {
    assert.ok(Number.isInteger(index[pos]));
  }

  assert.throws(() => applyFloydSteinberg(rgba, palette, 0, H), /Invalid frame size/);
  assert.throws(() => applyFloydSteinberg(rgba, [], W, H), /Palette is empty/);
  assert.throws(() => applyFloydSteinberg(new Uint8Array(12), palette, W, H), /too small/);

  // Single-color palette must still work everywhere.
  const one = applyFloydSteinberg(rgba, [[10, 20, 30]], W, H);
  assert.ok(one.every((v) => v === 0));
});

test('GifStreamEncoder produces a decodable dithered GIF', () => {
  const W = 96;
  const H = 64;
  const frames = [grayGradient(W, H), grayGradient(W, H).map((v, i) => (i % 4 === 3 ? 255 : v))];
  const enc = new GifStreamEncoder({ colors: 16, frameDelay: 80, holdMs: 0, dither: true });
  frames.forEach((f) => enc.addFrame(f, W, H));
  const bytes = enc.finish();
  assert.equal(bytes[0], 0x47); // G
  assert.equal(bytes[1], 0x49); // I
  assert.equal(bytes[2], 0x46); // F
  assert.equal(bytes[bytes.length - 1], 0x3b);

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'webgif-dither-'));
  const file = path.join(dir, 'dithered.gif');
  fs.writeFileSync(file, Buffer.from(bytes));
  const res = spawnSync('python', [path.join(ROOT, 'test', 'verify_gif.py'), file], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr);
  const facts = JSON.parse(res.stdout.trim());
  assert.equal(facts.n_frames, 2);
  assert.deepEqual(facts.size, [W, H]);
  assert.deepEqual(facts.durations, [80, 80]);

  // Dithering is enabled by default.
  const defaultEnc = new GifStreamEncoder({ colors: 16, frameDelay: 80, holdMs: 0 });
  assert.equal(defaultEnc.dither, true);
  const plainEnc = new GifStreamEncoder({ colors: 16, frameDelay: 80, holdMs: 0, dither: false });
  assert.equal(plainEnc.dither, false);
});
