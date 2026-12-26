/* WebGif content script — runs in the page's isolated world on demand. */
(() => {
  if (window.__webgifContentLoaded) return;
  window.__webgifContentLoaded = true;

  const STYLE_ID = '__webgif_capture_style';
  const HIDE_SCROLLBAR_CLASS = '__webgif_hide_scrollbar';
  let state = null;

  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));
  const settleFrames = async () => {
    await nextFrame();
    await nextFrame();
  };

  function getScroller() {
    return document.scrollingElement || document.documentElement;
  }

  function measure() {
    const scroller = getScroller();
    const docEl = document.documentElement;
    const body = document.body;
    const scrollHeight = Math.max(
      scroller ? scroller.scrollHeight : 0,
      docEl ? docEl.scrollHeight : 0,
      body ? body.scrollHeight : 0
    );
    const viewportHeight = Math.max(1, window.innerHeight);
    const maxScroll = Math.max(0, scrollHeight - viewportHeight);
    return {
      y: Math.round(window.scrollY || (scroller ? scroller.scrollTop : 0)),
      x: Math.round(window.scrollX || (scroller ? scroller.scrollLeft : 0)),
      scrollHeight,
      viewportHeight,
      maxScroll,
      viewportWidth: window.innerWidth,
      dpr: window.devicePixelRatio || 1,
      title: document.title || location.hostname || '',
      url: location.href,
      host: location.hostname || '',
    };
  }

  function injectStyle(hideScrollbar) {
    let style = document.getElementById(STYLE_ID);
    if (!style) {
      style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = `
        html, body {
          scroll-behavior: auto !important;
          overscroll-behavior: none !important;
        }
        html {
          scroll-snap-type: none !important;
        }
        html.${HIDE_SCROLLBAR_CLASS} {
          scrollbar-width: none !important;
        }
        html.${HIDE_SCROLLBAR_CLASS}::-webkit-scrollbar,
        html.${HIDE_SCROLLBAR_CLASS} body::-webkit-scrollbar {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
          background: transparent !important;
        }
      `;
      (document.head || document.documentElement).appendChild(style);
    }
    document.documentElement.classList.toggle(HIDE_SCROLLBAR_CLASS, hideScrollbar !== false);
    return style;
  }

  function waitForImages(timeoutMs = 1200) {
    // Give lazy images a brief chance to decode, without blocking too long.
    const pending = Array.from(document.images || []).filter(
      (img) => !img.complete && img.loading !== 'lazy'
    );
    if (!pending.length) return Promise.resolve();
    return new Promise((resolve) => {
      let left = pending.length;
      const done = () => {
        left -= 1;
        if (left <= 0) resolve();
      };
      pending.forEach((img) => {
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      });
      setTimeout(resolve, timeoutMs);
    });
  }

  function cleanup(restoreScroll = true) {
    const prev = state;
    state = null;
    document.documentElement.classList.remove(HIDE_SCROLLBAR_CLASS);
    const style = document.getElementById(STYLE_ID);
    if (style) style.remove();
    if (prev && restoreScroll) {
      try {
        window.scrollTo({ left: prev.x, top: prev.y, behavior: 'instant' });
      } catch (_) {
        window.scrollTo(prev.x, prev.y);
      }
    }
  }

  async function prepare({ hideScrollbar = true } = {}) {
    if (state) cleanup(true);
    const before = measure();
    injectStyle(hideScrollbar);
    state = {
      x: before.x,
      y: before.y,
      restoreScroll: before.y > 0 || before.x > 0,
    };
    window.scrollTo({ left: 0, top: 0, behavior: 'instant' });
    await settleFrames();
    await waitForImages(900);
    await settleFrames();
    return { ...measure(), originalY: before.y };
  }

  async function scrollTo({ y = 0, waitForImages: waitImages = false }) {
    const before = measure();
    const target = Math.max(0, Math.min(Number(y) || 0, before.maxScroll));
    window.scrollTo({ left: 0, top: target, behavior: 'instant' });
    await settleFrames();
    if (waitImages) {
      await waitForImages(700);
      await settleFrames();
    }
    return measure();
  }

  async function handle(msg) {
    switch (msg.type) {
      case 'MEASURE':
        return measure();
      case 'PREPARE':
        return prepare(msg);
      case 'SCROLL_TO':
        return scrollTo(msg);
      case 'CLEANUP':
        cleanup(msg.restoreScroll !== false);
        return { cleaned: true };
      default:
        throw new Error('Unknown command: ' + msg.type);
    }
  }

  chrome.runtime.onConnect.addListener((port) => {
    if (port.name !== 'webgif') return;
    let disposed = false;

    port.onMessage.addListener((msg) => {
      const id = msg && msg.id;
      handle(msg || {})
        .then((result) => {
          if (!disposed) port.postMessage({ id, ok: true, ...result });
        })
        .catch((err) => {
          if (!disposed) {
            port.postMessage({
              id,
              ok: false,
              error: err && err.message ? err.message : String(err),
            });
          }
        });
    });

    port.onDisconnect.addListener(() => {
      disposed = true;
      // The popup closed or crashed mid-capture: always leave the page tidy.
      cleanup(true);
    });
  });
})();
