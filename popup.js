import {
  DEFAULT_SETTINGS,
  MAX_FRAMES,
  MIN_CAPTURE_INTERVAL_MS,
  SETTINGS_VERSION,
  normalizeSettings,
  buildScrollPlan,
  extendTargets,
  estimateSeconds,
  estimateOutputDimensions,
  formatBytes,
  makeFilename,
} from './lib/plan.js';
import { dirFor, normalizeLang, num, pickLang, t } from './lib/i18n.js';

const STORAGE_KEY = 'webgifSettings';
const LANG_KEY = 'webgifLang';
const $ = (id) => document.getElementById(id);

const ui = { lang: 'fa' };
const T = (key, params) => t(ui.lang, key, params);
const N = (value) => num(ui.lang, value);
const D = (value) => num(ui.lang, value, { grouped: false });

const els = {
  pageTitle: $('pageTitle'),
  pageInfo: $('pageInfo'),
  previewCard: $('previewCard'),
  previewFrame: $('previewFrame'),
  previewImg: $('previewImg'),
  previewPlaceholder: $('previewPlaceholder'),
  statusPill: $('statusPill'),
  statusPillText: $('statusPillText'),
  frameBadge: $('frameBadge'),
  progressWrap: $('progressWrap'),
  progressBar: $('progressBar'),
  statusText: $('statusText'),
  errorBox: $('errorBox'),
  errorText: $('errorText'),
  settingsForm: $('settingsForm'),
  width: $('width'),
  stepPercent: $('stepPercent'),
  frameDelay: $('frameDelay'),
  colors: $('colors'),
  holdMs: $('holdMs'),
  settleMs: $('settleMs'),
  loop: $('loop'),
  dither: $('dither'),
  hideScrollbar: $('hideScrollbar'),
  restoreScroll: $('restoreScroll'),
  autoDownload: $('autoDownload'),
  advancedBox: $('advancedBox'),
  estimate: $('estimate'),
  estimateText: $('estimateText'),
  captureActions: $('captureActions'),
  startBtn: $('startBtn'),
  startBtnText: $('startBtnText'),
  cancelBtn: $('cancelBtn'),
  cancelBtnText: $('cancelBtnText'),
  hint: $('hint'),
  resultCard: $('resultCard'),
  resultMeta: $('resultMeta'),
  resultImg: $('resultImg'),
  resultNote: $('resultNote'),
  downloadBtn: $('downloadBtn'),
  againBtn: $('againBtn'),
  langBtns: [...document.querySelectorAll('.lang-btn')],
};

const SELECT_IDS = ['width', 'stepPercent', 'frameDelay', 'colors', 'holdMs', 'settleMs'];
const TOGGLE_IDS = ['loop', 'dither', 'hideScrollbar', 'restoreScroll', 'autoDownload'];

class CancelledError extends Error {
  constructor() {
    super('Cancelled');
    this.name = 'CancelledError';
  }
}

class UserError extends Error {
  constructor(code, data = {}) {
    super(code);
    this.name = 'UserError';
    this.code = code;
    this.data = data;
  }
}

const state = {
  phase: 'init', // init | idle | preparing | capturing | finalizing | done
  settings: { ...DEFAULT_SETTINGS },
  tabId: null,
  windowId: null,
  host: '',
  metrics: null,
  plan: null,
  loadError: null,
  pageAccessible: false,
  port: null,
  portDead: false,
  pending: new Map(),
  seq: 0,
  lastCaptureAt: 0,
  job: null,
  result: null,
  // Localized dynamic UI state, kept so switching language re-renders in place.
  pill: { key: 'pill.ready', tone: 'idle', params: null },
  statusFn: null,
  cancelLabelKey: 'btn.cancel',
  errorFn: null,
  resultNoteFn: null,
  frameBadgeData: null,
  pageCardMode: 'loading',
};

/* ------------------------------------------------------------------ */
/* Settings + UI helpers                                               */
/* ------------------------------------------------------------------ */

function readSettingsFromControls() {
  const raw = {
    width: Number(els.width.value),
    stepPercent: Number(els.stepPercent.value),
    frameDelay: Number(els.frameDelay.value),
    colors: Number(els.colors.value),
    holdMs: Number(els.holdMs.value),
    settleMs: Number(els.settleMs.value),
    loop: els.loop.checked,
    dither: els.dither.checked,
    hideScrollbar: els.hideScrollbar.checked,
    restoreScroll: els.restoreScroll.checked,
    autoDownload: els.autoDownload.checked,
  };
  return normalizeSettings(raw);
}

function syncControls() {
  const s = state.settings;
  for (const id of SELECT_IDS) els[id].value = String(s[id]);
  for (const id of TOGGLE_IDS) els[id].checked = Boolean(s[id]);
}

function saveSettings() {
  chrome.storage.local
    .set({ [STORAGE_KEY]: { ...state.settings, version: SETTINGS_VERSION } })
    .catch(() => {});
}

function setFormDisabled(disabled) {
  for (const id of [...SELECT_IDS, ...TOGGLE_IDS]) els[id].disabled = disabled;
}

function setPill(key, tone, params = null) {
  state.pill = { key, tone, params };
  els.statusPill.dataset.tone = tone;
  els.statusPillText.textContent = T(key, params || undefined);
}

function setStatusText(fn) {
  state.statusFn = typeof fn === 'function' ? fn : () => String(fn ?? '');
  els.statusText.textContent = state.statusFn();
}

function setError(message) {
  if (message) {
    state.errorFn = typeof message === 'function' ? message : () => message;
    els.errorText.textContent = state.errorFn();
    els.errorBox.hidden = false;
  } else {
    state.errorFn = null;
    els.errorBox.hidden = true;
    els.errorText.textContent = '';
  }
}

function setProgress(percent, indeterminate = false) {
  els.progressWrap.hidden = false;
  els.progressWrap.classList.toggle('indeterminate', indeterminate);
  els.progressBar.style.width = indeterminate ? '' : `${Math.max(0, Math.min(100, percent))}%`;
}

function hideProgress() {
  els.progressWrap.hidden = true;
  els.progressWrap.classList.remove('indeterminate');
  els.progressBar.style.width = '0%';
}

function setFrameBadge(captured, total) {
  if (captured == null) {
    state.frameBadgeData = null;
    els.frameBadge.hidden = true;
    return;
  }
  state.frameBadgeData = { captured, total };
  els.frameBadge.hidden = false;
  els.frameBadge.textContent = T('frame.badge', { current: N(captured), total: N(total) });
}

function setCancelLabel(key) {
  state.cancelLabelKey = key;
  els.cancelBtnText.textContent = T(key);
}

function setBusyUI(busy) {
  els.captureActions.classList.toggle('is-busy', busy);
  els.startBtn.hidden = busy;
  els.cancelBtn.hidden = !busy;
  els.cancelBtn.disabled = false;
  setCancelLabel('btn.cancel');
  setFormDisabled(busy);
}

function resetPreview() {
  els.previewImg.hidden = true;
  els.previewImg.removeAttribute('src');
  els.previewPlaceholder.hidden = false;
}

function showSettingsView() {
  els.resultCard.hidden = true;
  els.previewCard.hidden = false;
  els.settingsForm.hidden = false;
}

/* ------------------------------------------------------------------ */
/* Estimation + page card                                              */
/* ------------------------------------------------------------------ */

function recomputePlan() {
  if (!state.metrics) {
    state.plan = null;
    return null;
  }
  state.plan = buildScrollPlan({
    maxScroll: state.metrics.maxScroll,
    viewportHeight: state.metrics.viewportHeight,
    stepPercent: state.settings.stepPercent,
    maxFrames: MAX_FRAMES,
  });
  return state.plan;
}

function computeCanStart() {
  return (
    state.phase === 'idle' &&
    state.pageAccessible &&
    Boolean(state.plan) &&
    !state.plan.tooMany &&
    state.plan.frameCount > 1
  );
}

function updateStartAvailability() {
  const canStart = computeCanStart();
  els.startBtn.disabled = !canStart;
  if (state.phase === 'idle') {
    els.startBtnText.textContent = els.errorBox.hidden ? T('btn.create') : T('btn.tryAgain');
  }
}

function renderPageLoadingCard() {
  state.pageCardMode = 'loading';
  els.pageTitle.textContent = T('page.checking');
  els.pageTitle.title = '';
  els.pageInfo.textContent = T('page.wait');
}

function renderPageFailureCard() {
  state.pageCardMode = 'failure';
  els.pageTitle.textContent = T('page.failure.title');
  els.pageTitle.title = '';
  els.pageInfo.textContent = T('page.failure.sub');
}

function renderPageCard() {
  const m = state.metrics;
  if (!m) return;
  state.pageCardMode = 'metrics';
  els.pageTitle.textContent = m.title || T('page.fallback');
  els.pageTitle.title = m.title || '';
  const parts = [m.host || T('page.local')];
  if (m.maxScroll >= 4) parts.push(T('page.height', { px: N(m.scrollHeight) }));
  if (state.plan && !state.plan.tooMany && state.plan.frameCount > 1) {
    parts.push(T('page.frames', { count: N(state.plan.frameCount) }));
  }
  els.pageInfo.textContent = parts.join(' • ');
}

function setEstimateMessage(prefix, dims = null) {
  els.estimateText.textContent = prefix;
  if (dims) {
    const size = document.createElement('bdi');
    size.dir = 'ltr';
    size.textContent = `${D(dims.width)}×${D(dims.height)}`;
    els.estimateText.append(T('estimate.dimsSeparator'), size);
  }
}

function renderEstimate() {
  // No metrics yet (loading or blocked page).
  if (!state.metrics) {
    state.plan = null;
    els.estimate.dataset.tone = state.loadError ? 'warning' : 'muted';
    els.estimateText.textContent = state.loadError
      ? friendlyError(state.loadError)
      : T('estimate.loading');
    updateStartAvailability();
    return;
  }

  const plan = recomputePlan();
  renderPageCard();

  if (state.metrics.maxScroll < 4) {
    els.estimate.dataset.tone = 'warning';
    els.estimateText.textContent = T('estimate.noScroll');
  } else if (plan.tooMany) {
    els.estimate.dataset.tone = 'warning';
    els.estimateText.textContent = T('estimate.tooLong', {
      frames: N(plan.frameCount),
      max: N(MAX_FRAMES),
    });
  } else {
    els.estimate.dataset.tone = 'default';
    const dims = estimateOutputDimensions(state.metrics, state.settings.width);
    const seconds = estimateSeconds(plan.frameCount, state.settings.settleMs);
    setEstimateMessage(
      T('estimate.summary', { frames: N(plan.frameCount), seconds: N(seconds) }),
      dims
    );
  }
  updateStartAvailability();
}

function handlePageFailure(err) {
  state.pageAccessible = false;
  state.metrics = null;
  state.plan = null;
  state.loadError = err;
  renderPageFailureCard();
  renderEstimate();
}

/* ------------------------------------------------------------------ */
/* Errors                                                              */
/* ------------------------------------------------------------------ */

function friendlyError(err) {
  const code = err && err.code ? err.code : '';
  const raw = String(err && err.message ? err.message : err || '');

  if (code === 'NOT_SCROLLABLE') {
    return T('error.notScrollable');
  }
  if (code === 'TOO_MANY_FRAMES') {
    return T('error.tooManyFrames', { max: N(MAX_FRAMES) });
  }
  if (/NO_ACTIVE_TAB/.test(raw)) return T('error.noActiveTab');
  if (/activeTab|all_urls/i.test(raw) && /permission/i.test(raw)) {
    return T('error.activeTabPermission');
  }
  if (/file:\/\//i.test(raw)) {
    return T('error.fileAccess');
  }
  if (
    /Cannot access|chrome:\/\/|extension:\/\/|edge:\/\/|about:|Missing host permission|extensions gallery|webstore|Cannot access contents/i.test(
      raw
    )
  ) {
    return T('error.unsupportedPage');
  }
  if (/MAX_CAPTURE_VISIBLE_TAB|quota/i.test(raw)) {
    return T('error.captureQuota');
  }
  if (
    /PORT_DISCONNECTED|Receiving end does not exist|No tab with id|tab was closed|message port closed|frame was removed|No frame with id|Cannot access contents of the page/i.test(
      raw
    )
  ) {
    return T('error.connectionLost');
  }
  if (/WORKER|Encoder|Invalid frame|pixel buffer|No frames|same size/i.test(raw)) {
    return T('error.worker', { detail: raw });
  }
  return T('error.generic', { detail: raw || T('error.unknown') });
}

/* ------------------------------------------------------------------ */
/* Page connection (content script port)                               */
/* ------------------------------------------------------------------ */

function disconnectPort() {
  const port = state.port;
  state.port = null;
  state.portDead = false;
  for (const pending of state.pending.values()) pending.reject(new Error('PORT_DISCONNECTED'));
  state.pending.clear();
  if (port) {
    try {
      port.disconnect();
    } catch (_) {}
  }
}

async function connectPage() {
  disconnectPort();
  await chrome.scripting.executeScript({
    target: { tabId: state.tabId, frameIds: [0] },
    files: ['content.js'],
  });

  const port = chrome.tabs.connect(state.tabId, { name: 'webgif', frameId: 0 });
  state.port = port;
  state.portDead = false;

  port.onMessage.addListener((msg) => {
    if (!msg || typeof msg.id !== 'number') return;
    const pending = state.pending.get(msg.id);
    if (!pending) return;
    state.pending.delete(msg.id);
    if (msg.ok) pending.resolve(msg);
    else pending.reject(new Error(msg.error || 'PAGE_ERROR'));
  });

  port.onDisconnect.addListener(() => {
    void chrome.runtime.lastError;
    if (state.port !== port) return;
    state.portDead = true;
    for (const pending of state.pending.values()) pending.reject(new Error('PORT_DISCONNECTED'));
    state.pending.clear();
    if (state.job && !state.job.cancelled && state.phase !== 'finalizing' && state.phase !== 'done') {
      state.job.workerError = state.job.workerError || new Error('PORT_DISCONNECTED');
      if (state.job.wake) state.job.wake();
    }
  });
}

function sendToPage(type, payload = {}) {
  return new Promise((resolve, reject) => {
    if (!state.port || state.portDead) {
      reject(new Error('PORT_DISCONNECTED'));
      return;
    }
    const id = ++state.seq;
    state.pending.set(id, { resolve, reject });
    try {
      state.port.postMessage({ id, type, ...payload });
    } catch (err) {
      state.pending.delete(id);
      reject(err);
    }
  });
}

async function resolveTarget() {
  // Optional ?tabId= hook used by automated tests (popup page opened in its own window).
  const params = new URLSearchParams(location.search);
  const debugTabId = Number(params.get('tabId'));
  let tab;
  if (Number.isInteger(debugTabId) && debugTabId > 0) {
    tab = await chrome.tabs.get(debugTabId);
  } else {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    tab = tabs && tabs[0];
  }
  if (!tab || !Number.isInteger(tab.id)) throw new Error('NO_ACTIVE_TAB');
  state.tabId = tab.id;
  state.windowId = tab.windowId;
}

async function loadPage({ reconnect = false } = {}) {
  if (!state.tabId) {
    handlePageFailure(new Error('NO_ACTIVE_TAB'));
    return false;
  }
  state.pageAccessible = false;
  state.metrics = null;
  state.plan = null;
  state.loadError = null;
  renderPageLoadingCard();
  renderEstimate();

  try {
    const tab = await chrome.tabs.get(state.tabId);
    if (Number.isInteger(tab.windowId)) state.windowId = tab.windowId;
    if (reconnect || !state.port || state.portDead) await connectPage();
    const metrics = await sendToPage('MEASURE');
    state.metrics = metrics;
    state.pageAccessible = true;
    state.host = metrics.host || '';
    renderEstimate();
    return true;
  } catch (err) {
    handlePageFailure(err);
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* Worker + frame pipeline                                             */
/* ------------------------------------------------------------------ */

function createJob(settings) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const previewCanvas = document.createElement('canvas');
  const previewCtx = previewCanvas.getContext('2d');
  return {
    settings,
    canvas,
    ctx,
    previewCanvas,
    previewCtx,
    worker: null,
    donePromise: null,
    doneResolve: null,
    doneReject: null,
    cancelled: false,
    workerError: null,
    total: 0,
    captured: 0,
    wake: null,
  };
}

function startWorker(job) {
  const worker = new Worker('encoder.worker.js', { type: 'module' });
  job.worker = worker;
  job.donePromise = new Promise((resolve, reject) => {
    job.doneResolve = resolve;
    job.doneReject = reject;
  });
  job.donePromise.catch(() => {});

  worker.onmessage = (event) => {
    const msg = event.data || {};
    if (msg.type === 'done') {
      job.doneResolve?.(msg);
    } else if (msg.type === 'error') {
      const err = new Error(msg.error || 'WORKER_ERROR');
      job.workerError = job.workerError || err;
      job.doneReject?.(err);
      if (job.wake) job.wake();
    }
  };
  worker.onerror = (event) => {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    const err = new Error((event && event.message) || 'WORKER_CRASHED');
    job.workerError = job.workerError || err;
    job.doneReject?.(err);
    if (job.wake) job.wake();
  };

  worker.postMessage({
    type: 'start',
    options: {
      colors: job.settings.colors,
      frameDelay: job.settings.frameDelay,
      holdMs: job.settings.holdMs,
      loop: job.settings.loop,
      dither: job.settings.dither,
    },
  });
}

function terminateWorker(job) {
  if (!job || !job.worker) return;
  const worker = job.worker;
  job.worker = null;
  try {
    worker.postMessage({ type: 'cancel' });
  } catch (_) {}
  try {
    worker.terminate();
  } catch (_) {}
}

function checkAbort(job) {
  if (job.cancelled) throw new CancelledError();
  if (job.workerError) throw job.workerError;
}

function abortableSleep(ms, job) {
  return new Promise((resolve, reject) => {
    const deadline = performance.now() + Math.max(0, ms);
    let timer = 0;
    const finish = (fn, value) => {
      clearTimeout(timer);
      job.wake = null;
      fn(value);
    };
    const check = () => {
      if (job.cancelled) return finish(reject, new CancelledError());
      if (job.workerError) return finish(reject, job.workerError);
      const left = deadline - performance.now();
      if (left <= 0) return finish(resolve);
      timer = setTimeout(check, Math.min(60, Math.max(8, left)));
    };
    job.wake = () => {
      clearTimeout(timer);
      check();
    };
    timer = setTimeout(check, Math.min(60, Math.max(8, ms)));
  });
}

async function captureWithRetry(job) {
  let attempt = 0;
  for (;;) {
    checkAbort(job);
    const wait = state.lastCaptureAt + MIN_CAPTURE_INTERVAL_MS - Date.now();
    if (wait > 0) await abortableSleep(wait, job);
    checkAbort(job);

    state.lastCaptureAt = Date.now();
    try {
      return await chrome.tabs.captureVisibleTab(state.windowId, { format: 'png' });
    } catch (err) {
      const msg = String(err && err.message ? err.message : err);
      if (/MAX_CAPTURE_VISIBLE_TAB|quota/i.test(msg) && attempt < 4) {
        attempt += 1;
        await abortableSleep(700 + attempt * 450, job);
        continue;
      }
      throw err;
    }
  }
}

async function makeFrame(job, dataUrl, targetWidth) {
  const blob = await (await fetch(dataUrl)).blob();
  const bitmap = await createImageBitmap(blob);
  try {
    const srcW = bitmap.width;
    const srcH = bitmap.height;
    const wanted = Math.max(0, Math.round(Number(targetWidth) || 0)); // 0 = native width
    const outW = wanted > 0 ? Math.max(1, Math.min(wanted, srcW)) : srcW;
    const outH = outW === srcW ? srcH : Math.max(1, Math.round((srcH * outW) / srcW));

    const { canvas, ctx, previewCanvas, previewCtx } = job;
    if (canvas.width !== outW) canvas.width = outW;
    if (canvas.height !== outH) canvas.height = outH;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, outW, outH);

    const pw = 300;
    const ph = Math.max(1, Math.round((outH * pw) / outW));
    previewCanvas.width = pw;
    previewCanvas.height = ph;
    previewCtx.imageSmoothingEnabled = true;
    previewCtx.imageSmoothingQuality = 'medium';
    previewCtx.drawImage(canvas, 0, 0, outW, outH, 0, 0, pw, ph);
    const previewUrl = previewCanvas.toDataURL('image/jpeg', 0.74);

    const imageData = ctx.getImageData(0, 0, outW, outH);
    return { rgba: imageData.data, width: outW, height: outH, previewUrl };
  } finally {
    if (typeof bitmap.close === 'function') bitmap.close();
  }
}

/* ------------------------------------------------------------------ */
/* Capture flow                                                        */
/* ------------------------------------------------------------------ */

function clearError() {
  if (!els.errorBox.hidden) {
    setError(null);
    updateStartAvailability();
  }
}

async function startCapture() {
  if (state.phase !== 'idle') return;

  if (!state.port || state.portDead || !state.pageAccessible) {
    const ok = await loadPage({ reconnect: true });
    if (!ok) return;
  }
  if (state.phase !== 'idle') return;

  const settings = { ...state.settings };
  const job = createJob(settings);
  state.job = job;
  state.phase = 'preparing';

  setError(null);
  showSettingsView();
  resetPreview();
  setPill('pill.preparing', 'working');
  setStatusText(() => T('status.preparing'));
  setBusyUI(true);
  setFrameBadge(null);
  setProgress(0, false);
  els.cancelBtn.disabled = false;

  let cleaned = false;
  try {
    const info = await sendToPage('PREPARE', { hideScrollbar: settings.hideScrollbar });
    checkAbort(job);

    state.metrics = info;
    state.pageAccessible = true;
    state.host = info.host || state.host;
    const plan = recomputePlan();
    renderPageCard();
    renderEstimate();

    if (info.maxScroll < 4 || plan.frameCount < 2) throw new UserError('NOT_SCROLLABLE');
    if (plan.tooMany) throw new UserError('TOO_MANY_FRAMES');

    state.phase = 'capturing';
    startWorker(job);

    const positions = [...plan.positions];
    let total = positions.length;
    let captured = 0;
    let lastKnownMax = info.maxScroll;
    job.total = total;

    setPill('pill.recording', 'working');
    setStatusText(() => T('status.recordingStart'));
    setFrameBadge(captured, total);

    while (positions.length) {
      checkAbort(job);
      const target = positions.shift();
      const isFirst = captured === 0;
      const isLastPlanned = positions.length === 0;

      await sendToPage('SCROLL_TO', { y: target, waitForImages: isFirst || isLastPlanned });
      checkAbort(job);
      await abortableSleep(settings.settleMs, job);

      const dataUrl = await captureWithRetry(job);
      checkAbort(job);
      const frame = await makeFrame(job, dataUrl, settings.width);
      checkAbort(job);

      job.worker.postMessage(
        { type: 'frame', rgba: frame.rgba.buffer, width: frame.width, height: frame.height, index: captured },
        [frame.rgba.buffer]
      );
      captured += 1;
      job.captured = captured;

      els.previewImg.src = frame.previewUrl;
      els.previewImg.hidden = false;
      els.previewPlaceholder.hidden = true;
      setFrameBadge(captured, total);
      setProgress(Math.round((captured / total) * 100), false);
      setStatusText(() =>
        captured >= total
          ? T('status.lastFrame')
          : T('status.capturing', { current: N(captured), total: N(total) })
      );

      // Lazy content can make the page taller while scrolling: extend once needed.
      if (positions.length === 0 && captured < MAX_FRAMES) {
        let measured = null;
        try {
          measured = await sendToPage('MEASURE');
        } catch (err) {
          checkAbort(job);
        }
        if (measured && measured.maxScroll > lastKnownMax + 8 && measured.y < measured.maxScroll - 8) {
          const extra = extendTargets({
            currentY: measured.y,
            maxScroll: measured.maxScroll,
            stepPx: plan.stepPx,
            framesSoFar: captured,
            maxFrames: MAX_FRAMES,
          });
          if (extra.length) {
            positions.push(...extra);
            total += extra.length;
            job.total = total;
            lastKnownMax = measured.maxScroll;
            setFrameBadge(captured, total);
          }
        }
      }
    }

    checkAbort(job);
    state.phase = 'finalizing';
    els.cancelBtn.disabled = true;
    setCancelLabel('btn.building');
    setPill('pill.building', 'working');
    setStatusText(() => T('status.finalizing'));
    setFrameBadge(null);
    setProgress(100, true);

    // Put the page back as soon as capture is done; encoding continues in the worker.
    try {
      await sendToPage('CLEANUP', { restoreScroll: settings.restoreScroll });
      cleaned = true;
    } catch (_) {}
    if (!cleaned) {
      // Page vanished during capture is fine as long as frames were captured.
      try {
        await sendToPage('CLEANUP', { restoreScroll: settings.restoreScroll });
        cleaned = true;
      } catch (_) {}
    }

    if (job.workerError) throw job.workerError;
    job.worker.postMessage({ type: 'finish' });
    const done = await job.donePromise;
    if (!done || !done.bytes) throw new Error('WORKER_NO_OUTPUT');

    const blob = new Blob([done.bytes], { type: 'image/gif' });
    showResult({
      blob,
      width: done.width,
      height: done.height,
      frames: done.frameCount,
      bytes: blob.size,
      host: state.host,
    });
  } catch (err) {
    const wasCancelled = err instanceof CancelledError || (job.cancelled && !job.workerError);
    if (!cleaned) {
      try {
        await sendToPage('CLEANUP', { restoreScroll: settings.restoreScroll });
      } catch (_) {}
      cleaned = true;
    }
    terminateWorker(job);

    if (wasCancelled) {
      resetAfterCancel();
    } else {
      showCaptureError(job.workerError || err);
    }
  } finally {
    if (!cleaned) {
      try {
        await sendToPage('CLEANUP', { restoreScroll: settings.restoreScroll });
      } catch (_) {}
    }
    terminateWorker(job);
    if (state.job === job) state.job = null;
  }
}

function requestCancel() {
  const job = state.job;
  if (!job || job.cancelled || state.phase === 'finalizing' || state.phase === 'done') return;
  job.cancelled = true;
  els.cancelBtn.disabled = true;
  setCancelLabel('btn.cancelling');
  setStatusText(() => T('status.cancelling'));
  if (job.wake) job.wake();
}

function resetToIdleChrome() {
  showSettingsView();
  setBusyUI(false);
  resetPreview();
  hideProgress();
  setFrameBadge(null);
  els.cancelBtn.disabled = false;
  setCancelLabel('btn.cancel');
}

function resetAfterCancel() {
  state.phase = 'idle';
  resetToIdleChrome();
  setPill('pill.ready', 'idle');
  setStatusText(() => T('status.cancelled'));
  setError(null);
  updateStartAvailability();
}

function showCaptureError(err) {
  state.phase = 'idle';
  resetToIdleChrome();
  setPill('pill.error', 'error');
  setStatusText(() => T('status.captureFailed'));
  setError(() => friendlyError(err));
  updateStartAvailability();
}

/* ------------------------------------------------------------------ */
/* Result + download                                                   */
/* ------------------------------------------------------------------ */

function revokeResult() {
  if (state.result && state.result.url) URL.revokeObjectURL(state.result.url);
  state.result = null;
}

function showResult({ blob, width, height, frames, bytes, host }) {
  revokeResult();
  const url = URL.createObjectURL(blob);
  const filename = makeFilename(host, new Date());
  state.result = { blob, url, filename, bytes, width, height, frames };
  state.phase = 'done';
  state.resultNoteFn = null;

  state.job = null;
  els.previewCard.hidden = true;
  els.settingsForm.hidden = true;
  setError(null);
  els.resultCard.hidden = false;
  els.resultImg.src = url;
  renderResultMeta();
  els.resultNote.textContent = '';
  els.downloadBtn.disabled = false;
  setPill('pill.done', 'success');
  setBusyUI(false);
  hideProgress();
  setFrameBadge(null);

  if (state.settings.autoDownload) {
    downloadResult(true);
  } else {
    setResultNote(() => T('result.readyNote'), false);
  }
}

function renderResultMeta() {
  const result = state.result;
  if (!result) return;
  els.resultMeta.textContent = '';
  const dims = document.createElement('bdi');
  dims.dir = 'ltr';
  dims.textContent = `${D(result.width)}×${D(result.height)}`;
  const frameCount = document.createElement('span');
  frameCount.textContent = T('result.frames', { count: N(result.frames) });
  const size = document.createElement('bdi');
  size.dir = 'ltr';
  size.textContent = formatBytes(result.bytes);
  els.resultMeta.append(dims, ' • ', frameCount, ' • ', size);
}

function setResultNote(text, ok, showFile = true) {
  const fn = typeof text === 'function' ? text : () => text;
  state.resultNoteFn = { fn, ok: Boolean(ok), showFile: Boolean(showFile) };
  renderResultNote();
}

function renderResultNote() {
  els.resultNote.textContent = '';
  const info = state.resultNoteFn;
  if (!info) return;
  const main = document.createElement(info.ok ? 'strong' : 'span');
  main.textContent = info.fn();
  els.resultNote.appendChild(main);
  if (info.showFile && state.result) {
    els.resultNote.appendChild(document.createTextNode(' '));
    const file = document.createElement('bdi');
    file.dir = 'ltr';
    file.textContent = state.result.filename;
    els.resultNote.appendChild(file);
  }
}

async function downloadResult(isAuto = false) {
  const result = state.result;
  if (!result || !result.url) return;
  try {
    await chrome.downloads.download({
      url: result.url,
      filename: result.filename,
      saveAs: false,
    });
    setResultNote(() => T(isAuto ? 'result.autoDownloaded' : 'result.downloadRestarted'), true);
  } catch (err) {
    setResultNote(() => T('result.downloadFailed'), false, false);
  }
}

async function startOver() {
  if (state.phase !== 'done') return;
  revokeResult();
  state.resultNoteFn = null;
  els.resultCard.hidden = true;
  els.resultImg.removeAttribute('src');
  els.resultNote.textContent = '';
  state.phase = 'idle';
  state.pageAccessible = false;
  state.metrics = null;
  state.plan = null;
  state.loadError = null;
  resetToIdleChrome();
  setError(null);
  setPill('pill.ready', 'idle');
  setStatusText(() => T('status.checkingAgain'));
  renderEstimate();
  const ok = await loadPage({ reconnect: true });
  setStatusText(() => T(ok ? 'status.startHint' : 'status.unsupported'));
  updateStartAvailability();
}

/* ------------------------------------------------------------------ */
/* Events + boot                                                       */
/* ------------------------------------------------------------------ */

function detectBrowserLang() {
  try {
    if (globalThis.chrome && chrome.i18n && typeof chrome.i18n.getUILanguage === 'function') {
      return chrome.i18n.getUILanguage();
    }
  } catch (_) {}
  try {
    return navigator.language || '';
  } catch (_) {
    return '';
  }
}

function applyStaticTexts() {
  for (const el of document.querySelectorAll('[data-i18n]')) {
    el.textContent = T(el.getAttribute('data-i18n'));
  }
  for (const el of document.querySelectorAll('[data-i18n-aria-label]')) {
    el.setAttribute('aria-label', T(el.getAttribute('data-i18n-aria-label')));
  }
  for (const el of document.querySelectorAll('[data-i18n-title]')) {
    el.setAttribute('title', T(el.getAttribute('data-i18n-title')));
  }
  for (const el of document.querySelectorAll('[data-i18n-alt]')) {
    el.setAttribute('alt', T(el.getAttribute('data-i18n-alt')));
  }
  for (const btn of els.langBtns) {
    const active = btn.dataset.lang === ui.lang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  }
}

function applyLanguage() {
  document.documentElement.lang = ui.lang;
  document.documentElement.dir = dirFor(ui.lang);
  applyStaticTexts();
}

function refreshDynamicUI() {
  if (state.pageCardMode === 'metrics' && state.metrics) renderPageCard();
  else if (state.pageCardMode === 'failure') renderPageFailureCard();
  else renderPageLoadingCard();

  els.statusPill.dataset.tone = state.pill.tone;
  els.statusPillText.textContent = T(state.pill.key, state.pill.params || undefined);
  if (state.frameBadgeData) {
    const { captured, total } = state.frameBadgeData;
    els.frameBadge.textContent = T('frame.badge', { current: N(captured), total: N(total) });
  }
  if (state.errorFn) els.errorText.textContent = state.errorFn();
  if (state.statusFn) els.statusText.textContent = state.statusFn();
  els.cancelBtnText.textContent = T(state.cancelLabelKey);
  renderEstimate();
  if (state.result) {
    renderResultMeta();
    renderResultNote();
  }
}

function setLanguage(lang) {
  const next = normalizeLang(lang);
  if (!next || next === ui.lang) return;
  ui.lang = next;
  try {
    const saving = chrome.storage.local.set({ [LANG_KEY]: next });
    if (saving && typeof saving.catch === 'function') saving.catch(() => {});
  } catch (_) {}
  applyLanguage();
  refreshDynamicUI();
}

function bindEvents() {
  els.settingsForm.addEventListener('submit', (event) => event.preventDefault());

  const onSettingChange = () => {
    state.settings = readSettingsFromControls();
    saveSettings();
    clearError();
    renderEstimate();
  };
  for (const id of [...SELECT_IDS, ...TOGGLE_IDS]) {
    els[id].addEventListener('change', onSettingChange);
  }

  els.startBtn.addEventListener('click', () => {
    startCapture();
  });
  els.cancelBtn.addEventListener('click', requestCancel);
  els.downloadBtn.addEventListener('click', () => downloadResult(false));
  els.againBtn.addEventListener('click', () => {
    startOver();
  });
  for (const btn of els.langBtns) {
    btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
  }
}

async function init() {
  let savedLang = null;
  try {
    const stored = await chrome.storage.local.get([STORAGE_KEY, LANG_KEY]);
    const saved = stored && stored[STORAGE_KEY];
    savedLang = stored && stored[LANG_KEY];
    // Settings from older versions (v1.0 had lower quality defaults) are replaced
    // once with the new quality defaults; later changes are kept.
    state.settings =
      saved && saved.version === SETTINGS_VERSION ? normalizeSettings(saved) : { ...DEFAULT_SETTINGS };
  } catch (_) {
    state.settings = { ...DEFAULT_SETTINGS };
  }
  ui.lang = pickLang(savedLang, detectBrowserLang(), 'en');
  applyLanguage();
  syncControls();
  bindEvents();

  state.phase = 'idle';
  setPill('pill.ready', 'idle');
  setStatusText(() => T('status.connecting'));
  resetPreview();
  hideProgress();
  setFrameBadge(null);
  renderEstimate();

  try {
    await resolveTarget();
    const ok = await loadPage({ reconnect: true });
    setStatusText(() => T(ok ? 'status.startHint' : 'status.unsupported'));
  } catch (err) {
    handlePageFailure(err);
    setStatusText(() => T('status.unsupported'));
  }
  updateStartAvailability();
}

init();
