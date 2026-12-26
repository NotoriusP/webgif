import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { GifStreamEncoder } from '../lib/gif-stream.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'webgif-test-'));

function makeFrame(w, h, shift = 0) {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = (y * w + x) * 4;
      // Colorful gradient background
      rgba[i] = Math.round((x / (w - 1)) * 255);
      rgba[i + 1] = Math.round((y / (h - 1)) * 255);
      rgba[i + 2] = 180;
      rgba[i + 3] = 255;

      // Moving white "card" with a dark bar (simulates scrolling content)
      const cx = ((x + shift * 24) % w + w) % w;
      const cy = (y + shift * 40) % h;
      if (cx > 12 && cx < 70 && cy > 10 && cy < 60) {
        rgba[i] = 250;
        rgba[i + 1] = 250;
        rgba[i + 2] = 252;
      }
      if (cx > 22 && cx < 58 && cy > 20 && cy < 28) {
        rgba[i] = 30;
        rgba[i + 1] = 30;
        rgba[i + 2] = 60;
      }
    }
  }
  return rgba;
}

/** Minimal GIF87a/89a block walker: counts frames, delays and loop metadata. */
function parseGif(bytes) {
  const buf = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const signature = buf.subarray(0, 6).toString('ascii');
  assert.match(signature, /^GIF8[79]a$/);

  let p = 6;
  const width = buf.readUInt16LE(p);
  const height = buf.readUInt16LE(p + 2);
  const packed = buf[p + 4];
  p += 7;
  if (packed & 0x80) p += 3 * (1 << ((packed & 0x07) + 1));

  const skipSubBlocks = () => {
    while (p < buf.length) {
      const size = buf[p];
      p += 1;
      if (size === 0) break;
      p += size;
    }
  };

  const delays = [];
  const palettes = [];
  let frames = 0;
  let loop = null;
  let gctSize = 0;

  while (p < buf.length) {
    const marker = buf[p];
    p += 1;
    if (marker === 0x3b) break;

    if (marker === 0x21) {
      const label = buf[p];
      p += 1;
      if (label === 0xf9) {
        const size = buf[p];
        assert.equal(size, 4);
        delays.push(buf.readUInt16LE(p + 2) * 10);
        p += 1 + size;
        assert.equal(buf[p], 0);
        p += 1;
      } else if (label === 0xff) {
        const size = buf[p];
        p += 1;
        const app = buf.subarray(p, p + size).toString('ascii');
        p += size;
        if (app === 'NETSCAPE2.0') {
          const subSize = buf[p];
          assert.equal(subSize, 3);
          p += 1;
          assert.equal(buf[p], 1);
          loop = buf.readUInt16LE(p + 1);
          p += subSize;
        }
        skipSubBlocks();
      } else {
        const size = buf[p];
        p += 1;
        if (size === 0) continue;
        p += size;
        skipSubBlocks();
      }
      continue;
    }

    if (marker === 0x2c) {
      const imgPacked = buf[p + 8];
      p += 9;
      if (imgPacked & 0x80) {
        const local = 3 * (1 << ((imgPacked & 0x07) + 1));
        palettes.push(local);
        p += local;
      } else {
        palettes.push(gctSize || 3 * (1 << ((packed & 0x07) + 1)));
      }
      p += 1; // LZW minimum code size
      skipSubBlocks();
      frames += 1;
      continue;
    }

    throw new Error(`Unexpected GIF marker 0x${marker.toString(16)} at ${p - 1}`);
  }

  return { signature, width, height, frames, delays, loop, palettes, trailer: buf[buf.length - 1] };
}

function pillowFacts(gifPath) {
  const res = spawnSync('python', [path.join(ROOT, 'test', 'verify_gif.py'), gifPath], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  assert.equal(res.status, 0, `Pillow failed: ${res.stderr}`);
  return JSON.parse(res.stdout.trim());
}

test('encodes a looping animation with per-frame palettes, delays and hold', () => {
  const W = 160;
  const H = 120;
  const enc = new GifStreamEncoder({ colors: 128, frameDelay: 100, holdMs: 1000, loop: true });
  const total = 4;
  for (let i = 0; i < total; i += 1) {
    const before = enc.addFrame(makeFrame(W, H, i * 2), W, H);
    // Frame 0 is held back until frame 1 arrives so the final frame can get a custom delay.
    assert.equal(before, i === 0 ? 0 : i);
  }
  const bytes = enc.finish();
  assert.equal(enc.encodedFrames, total);

  const gif = parseGif(bytes);
  assert.equal(gif.signature, 'GIF89a');
  assert.equal(gif.width, W);
  assert.equal(gif.height, H);
  assert.equal(gif.frames, total);
  assert.deepEqual(gif.delays, [100, 100, 100, 1100]);
  assert.equal(gif.loop, 0);
  assert.equal(gif.trailer, 0x3b);
  assert.ok(gif.palettes.every((size) => size <= 3 * 512), 'local palettes are not oversized');
  // 128-color palette needs a 128-entry (384-byte) color table at most.
  assert.ok(gif.palettes.every((size) => size <= 384));

  const file = path.join(OUT_DIR, 'looping.gif');
  fs.writeFileSync(file, Buffer.from(bytes));
  const facts = pillowFacts(file);
  assert.equal(facts.format, 'GIF');
  assert.deepEqual(facts.size, [W, H]);
  assert.equal(facts.n_frames, total);
  assert.equal(facts.is_animated, true);
  assert.deepEqual(facts.durations, [100, 100, 100, 1100]);
  assert.equal(facts.loop, 0);
});

test('play-once GIF omits the loop extension and uses 64 colors', () => {
  const W = 96;
  const H = 64;
  const enc = new GifStreamEncoder({ colors: 64, frameDelay: 60, holdMs: 250, loop: false });
  for (let i = 0; i < 3; i += 1) enc.addFrame(makeFrame(W, H, i), W, H);
  const bytes = enc.finish();

  const gif = parseGif(bytes);
  assert.equal(gif.frames, 3);
  assert.deepEqual(gif.delays, [60, 60, 310]);
  assert.equal(gif.loop, null);
  assert.ok(gif.palettes.every((size) => size <= 192), '64-color table is at most 192 bytes');

  const file = path.join(OUT_DIR, 'once.gif');
  fs.writeFileSync(file, Buffer.from(bytes));
  const facts = pillowFacts(file);
  assert.equal(facts.n_frames, 3);
  assert.equal(facts.is_animated, true);
  assert.deepEqual(facts.durations, [60, 60, 310]);
  assert.equal(facts.loop, null);
});

test('holding a single frame still produces a valid GIF', () => {
  const enc = new GifStreamEncoder({ colors: 256, frameDelay: 80, holdMs: 500 });
  enc.addFrame(makeFrame(64, 48, 0), 64, 48);
  const bytes = enc.finish();
  const gif = parseGif(bytes);
  assert.equal(gif.frames, 1);
  assert.deepEqual(gif.delays, [580]);
  const file = path.join(OUT_DIR, 'single.gif');
  fs.writeFileSync(file, Buffer.from(bytes));
  const facts = pillowFacts(file);
  assert.equal(facts.n_frames, 1);
  assert.equal(facts.format, 'GIF');
});

test('rejects invalid input clearly', () => {
  const enc = new GifStreamEncoder();
  assert.throws(() => enc.finish(), /No frames/);
  assert.throws(() => enc.addFrame(new Uint8Array(10), 0, 10), /Invalid frame size/);
  assert.throws(() => enc.addFrame(new Uint8Array(16), 4, 4), /too small/);

  const enc2 = new GifStreamEncoder();
  enc2.addFrame(new Uint8Array(4 * 4 * 4), 4, 4);
  assert.throws(() => enc2.addFrame(new Uint8Array(8 * 4 * 4), 8, 4), /same size/);
  enc2.finish();
  assert.throws(() => enc2.addFrame(new Uint8Array(16), 4, 4), /already finished/);
});
