/* Pure planning + settings helpers shared by the popup and Node tests. */

export const MAX_FRAMES = 160;

/** Default pause after each scroll so lazy content/layout can settle before capture. */
export const SETTLE_MS = 500;

/** Chrome allows at most 2 captureVisibleTab calls per second. */
export const MIN_CAPTURE_INTERVAL_MS = 600;

/** Bump when better defaults should replace settings saved by older versions. */
export const SETTINGS_VERSION = 2;

export const DEFAULT_SETTINGS = Object.freeze({
  width: 1080,
  stepPercent: 35,
  frameDelay: 150,
  colors: 256,
  holdMs: 1000,
  settleMs: 500,
  loop: true,
  hideScrollbar: true,
  restoreScroll: true,
  autoDownload: true,
  dither: true,
});

export const SETTING_OPTIONS = Object.freeze({
  // width 0 = native capture width (no downscaling)
  width: [0, 480, 640, 720, 960, 1080, 1280, 1600, 1920],
  stepPercent: [15, 20, 25, 35, 50, 65, 80, 100],
  frameDelay: [60, 100, 150, 220, 300, 450],
  colors: [64, 128, 256],
  holdMs: [0, 500, 1000, 2000, 3000],
  settleMs: [300, 500, 800, 1200],
});

/** Clamp stored/untrusted settings to values the UI actually offers. */
export function normalizeSettings(raw) {
  const out = { ...DEFAULT_SETTINGS };
  if (!raw || typeof raw !== 'object') return out;

  for (const key of ['width', 'stepPercent', 'frameDelay', 'colors', 'holdMs', 'settleMs']) {
    const value = Number(raw[key]);
    if (SETTING_OPTIONS[key].includes(value)) out[key] = value;
  }
  for (const key of ['loop', 'hideScrollbar', 'restoreScroll', 'autoDownload', 'dither']) {
    if (typeof raw[key] === 'boolean') out[key] = raw[key];
  }
  return out;
}

/**
 * Plan evenly spaced scroll positions from the top to the very bottom.
 * Returns frameCount even when the plan exceeds maxFrames (positions = null).
 */
export function buildScrollPlan({ maxScroll, viewportHeight, stepPercent, maxFrames = MAX_FRAMES }) {
  const max = Math.max(0, Math.round(Number(maxScroll) || 0));
  const vh = Math.max(1, Number(viewportHeight) || 1);
  const percent = Math.max(1, Number(stepPercent) || 50);
  const stepPx = Math.max(1, Math.round((vh * percent) / 100));

  if (max < 4) {
    return { positions: [0], frameCount: 1, stepPx, tooMany: false, maxFrames, maxScroll: 0 };
  }

  const steps = Math.max(1, Math.ceil(max / stepPx));
  const frameCount = steps + 1;
  if (frameCount > maxFrames) {
    return { positions: null, frameCount, stepPx, tooMany: true, maxFrames, maxScroll: max };
  }

  const positions = [];
  for (let i = 0; i <= steps; i += 1) {
    positions.push(Math.round((i * max) / steps));
  }
  positions[steps] = max;
  return { positions, frameCount, stepPx, tooMany: false, maxFrames, maxScroll: max };
}

/**
 * If the page grew while scrolling (lazy content, infinite feeds...), append a few
 * more targets up to the frame budget. Returns [] when nothing should be added.
 */
export function extendTargets({ currentY, maxScroll, stepPx, framesSoFar, maxFrames = MAX_FRAMES }) {
  const max = Math.max(0, Math.round(maxScroll));
  const y = Math.max(0, Math.round(currentY));
  const step = Math.max(1, Math.round(stepPx));
  const budget = Math.max(0, maxFrames - framesSoFar);
  const extra = [];
  if (budget === 0 || max - y < 8) return extra;

  let cursor = y;
  while (extra.length < budget && max - cursor >= 8) {
    cursor = Math.min(max, cursor + step);
    extra.push(cursor);
  }
  return extra;
}

/** Rough capture-time estimate for the UI (Chrome throttles captures to ~0.6s/frame). */
export function estimateSeconds(frameCount, settleMs = SETTLE_MS) {
  const frames = Math.max(1, Number(frameCount) || 1);
  const settle = Math.max(0, Number(settleMs) || 0);
  const perFrame = Math.max(MIN_CAPTURE_INTERVAL_MS, settle + 120);
  const totalMs = 800 + frames * perFrame + 400;
  return Math.max(1, Math.round(totalMs / 1000));
}

/**
 * Predict the output pixel size before capturing: width is capped by the native
 * capture width (CSS viewport * devicePixelRatio); width 0 means native width.
 */
export function estimateOutputDimensions(metrics, targetWidth = 0) {
  const vw = Math.max(1, Number(metrics && metrics.viewportWidth) || 1);
  const vh = Math.max(1, Number(metrics && metrics.viewportHeight) || 1);
  const dpr = Math.max(0.5, Number(metrics && metrics.dpr) || 1);
  const sourceWidth = Math.max(1, Math.round(vw * dpr));
  const wanted = targetWidth > 0 ? Math.round(targetWidth) : sourceWidth;
  const outW = Math.max(1, Math.min(wanted, sourceWidth));
  const outH = Math.max(1, Math.round((outW * vh) / vw));
  return { width: outW, height: outH };
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10240 ? 1 : 0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** Build a safe download filename, e.g. webgif-example-com-20261226-143015.gif */
export function makeFilename(host, date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const stamp =
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  const safeHost = String(host || 'page')
    .toLowerCase()
    .replace(/^www\./, '')
    .replace(/[^a-z0-9.-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'page';
  return `webgif-${safeHost}-${stamp}.gif`;
}
