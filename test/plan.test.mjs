import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_FRAMES,
  DEFAULT_SETTINGS,
  SETTING_OPTIONS,
  normalizeSettings,
  buildScrollPlan,
  extendTargets,
  estimateSeconds,
  estimateOutputDimensions,
  formatBytes,
  makeFilename,
} from '../lib/plan.js';

test('buildScrollPlan spreads frames evenly and always reaches the bottom', () => {
  const plan = buildScrollPlan({ maxScroll: 1000, viewportHeight: 800, stepPercent: 50 });
  assert.equal(plan.tooMany, false);
  assert.equal(plan.stepPx, 400);
  assert.deepEqual(plan.positions, [0, 333, 667, 1000]);
  assert.equal(plan.frameCount, 4);
  assert.equal(plan.positions.at(-1), 1000);
});

test('buildScrollPlan uses one step when the page is shorter than one step', () => {
  const plan = buildScrollPlan({ maxScroll: 300, viewportHeight: 800, stepPercent: 100 });
  assert.deepEqual(plan.positions, [0, 300]);
  assert.equal(plan.frameCount, 2);
});

test('buildScrollPlan treats a non-scrollable page as a single frame', () => {
  const plan = buildScrollPlan({ maxScroll: 0, viewportHeight: 800, stepPercent: 50 });
  assert.deepEqual(plan.positions, [0]);
  assert.equal(plan.frameCount, 1);
  assert.equal(plan.tooMany, false);
});

test('buildScrollPlan refuses pages that would need too many frames', () => {
  const plan = buildScrollPlan({ maxScroll: 100000, viewportHeight: 800, stepPercent: 50 });
  assert.equal(plan.tooMany, true);
  assert.equal(plan.positions, null);
  assert.equal(plan.frameCount, Math.ceil(100000 / 400) + 1);
  assert.ok(plan.frameCount > MAX_FRAMES);
});

test('every offered step keeps a 20,000px page under the frame cap at a 900px viewport', () => {
  for (const stepPercent of SETTING_OPTIONS.stepPercent) {
    const plan = buildScrollPlan({ maxScroll: 20000, viewportHeight: 900, stepPercent });
    assert.equal(plan.tooMany, false, `step ${stepPercent}%`);
    assert.equal(plan.positions.length, plan.frameCount);
    assert.ok(plan.positions.length <= MAX_FRAMES);
    assert.equal(plan.positions[0], 0);
    assert.equal(plan.positions.at(-1), 20000);
    // Monotonic and evenly spaced (allow rounding of a single pixel).
    for (let i = 1; i < plan.positions.length; i += 1) {
      assert.ok(plan.positions[i] > plan.positions[i - 1]);
      assert.ok(plan.positions[i] - plan.positions[i - 1] <= plan.stepPx + 1);
    }
  }
});

test('extendTargets adds frames for lazy page growth within the budget', () => {
  const extra = extendTargets({ currentY: 2000, maxScroll: 3000, stepPx: 400, framesSoFar: 6, maxFrames: 10 });
  assert.deepEqual(extra, [2400, 2800, 3000]);
  assert.deepEqual(extendTargets({ currentY: 3000, maxScroll: 3000, stepPx: 400, framesSoFar: 6, maxFrames: 10 }), []);
  assert.deepEqual(extendTargets({ currentY: 2000, maxScroll: 5000, stepPx: 400, framesSoFar: 10, maxFrames: 10 }), []);
});

test('extendTargets respects the remaining frame budget', () => {
  const extra = extendTargets({ currentY: 0, maxScroll: 5000, stepPx: 400, framesSoFar: 8, maxFrames: 10 });
  assert.equal(extra.length, 2);
});

test('normalizeSettings keeps valid values and falls back for junk', () => {
  const s = normalizeSettings({
    width: 960,
    stepPercent: 65,
    frameDelay: 999,
    colors: 128,
    holdMs: 2000,
    loop: false,
    hideScrollbar: 'yes',
    restoreScroll: true,
    autoDownload: false,
  });
  assert.equal(s.width, 960);
  assert.equal(s.stepPercent, 65);
  assert.equal(s.frameDelay, DEFAULT_SETTINGS.frameDelay);
  assert.equal(s.colors, 128);
  assert.equal(s.holdMs, 2000);
  assert.equal(s.loop, false);
  assert.equal(s.hideScrollbar, true);
  assert.equal(s.autoDownload, false);
  assert.equal(s.dither, true); // missing -> default on
  assert.equal(s.settleMs, DEFAULT_SETTINGS.settleMs);
  assert.deepEqual(normalizeSettings(null), DEFAULT_SETTINGS);
  assert.deepEqual(normalizeSettings({ width: 12345 }), DEFAULT_SETTINGS);
});

test('defaults favor quality (1080px, slow step, slow playback, dithering)', () => {
  assert.equal(DEFAULT_SETTINGS.width, 1080);
  assert.equal(DEFAULT_SETTINGS.stepPercent, 35);
  assert.equal(DEFAULT_SETTINGS.frameDelay, 150);
  assert.equal(DEFAULT_SETTINGS.colors, 256);
  assert.equal(DEFAULT_SETTINGS.dither, true);
  assert.ok(MAX_FRAMES >= 160);
});

test('normalizeSettings accepts high-quality options, original width and slower speeds', () => {
  const s = normalizeSettings({
    width: 0,
    stepPercent: 15,
    frameDelay: 450,
    colors: 256,
    settleMs: 1200,
    holdMs: 3000,
    dither: false,
  });
  assert.equal(s.width, 0, 'width 0 means native capture width');
  assert.equal(s.stepPercent, 15);
  assert.equal(s.frameDelay, 450);
  assert.equal(s.settleMs, 1200);
  assert.equal(s.holdMs, 3000);
  assert.equal(s.dither, false);
  for (const width of SETTING_OPTIONS.width) {
    assert.equal(normalizeSettings({ width }).width, width, `width ${width}`);
  }
  for (const settleMs of SETTING_OPTIONS.settleMs) {
    assert.equal(normalizeSettings({ settleMs }).settleMs, settleMs, `settle ${settleMs}`);
  }
  for (const delay of SETTING_OPTIONS.frameDelay) {
    assert.equal(normalizeSettings({ frameDelay: delay }).frameDelay, delay, `delay ${delay}`);
  }
});

test('estimateOutputDimensions handles DPR, downscaling, narrow windows and native width', () => {
  const highDpi = { viewportWidth: 1200, viewportHeight: 800, dpr: 2 };
  assert.deepEqual(estimateOutputDimensions(highDpi, 1080), { width: 1080, height: 720 });
  assert.deepEqual(estimateOutputDimensions(highDpi, 0), { width: 2400, height: 1600 });
  assert.deepEqual(estimateOutputDimensions(highDpi, 1920), { width: 1920, height: 1280 });
  assert.deepEqual(estimateOutputDimensions(highDpi, 480), { width: 480, height: 320 });

  const narrow = { viewportWidth: 420, viewportHeight: 760, dpr: 1 };
  // Never upscale: output is capped at the native capture width.
  assert.deepEqual(estimateOutputDimensions(narrow, 1080), { width: 420, height: 760 });
  assert.deepEqual(estimateOutputDimensions(narrow, 0), { width: 420, height: 760 });
  // Missing fields must not produce NaN.
  const unknown = estimateOutputDimensions({}, 720);
  assert.ok(unknown.width > 0 && unknown.height > 0);
});

test('estimateSeconds grows with settle time and frame count', () => {
  assert.ok(estimateSeconds(10, 1200) > estimateSeconds(10, 300));
  assert.ok(estimateSeconds(20, 500) > estimateSeconds(10, 500));
  assert.equal(estimateSeconds(1, 500), 2);
  // Covers the reported E2E timing closely (8 frames, 500ms settle => ~6s).
  assert.equal(estimateSeconds(8, 500), 6);
});

test('helpers format sizes, durations and filenames', () => {
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(2048), '2.0 KB');
  assert.equal(formatBytes(5 * 1024 * 1024), '5.00 MB');
  assert.ok(estimateSeconds(1) >= 1);
  assert.ok(estimateSeconds(12) > estimateSeconds(4));

  const name = makeFilename('https://www.Example.com:8080', new Date(2026, 11, 26, 9, 5, 7));
  // host strings with scheme are sanitized; typical input is a bare hostname:
  assert.match(name, /^webgif-.*-20261226-090507\.gif$/);
  const clean = makeFilename('www.example.com', new Date(2026, 0, 2, 3, 4, 5));
  assert.equal(clean, 'webgif-example.com-20260102-030405.gif');
  assert.match(makeFilename('', new Date(2026, 0, 2, 3, 4, 5)), /^webgif-page-/);
});
