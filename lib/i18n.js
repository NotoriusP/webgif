/* Pure UI i18n helpers (Persian + English) shared by the popup and Node tests. */

export const LANGS = Object.freeze(['fa', 'en']);

const MESSAGES = {
  /* Header + static UI */
  'brand.subtitle': { fa: 'اسکرول کن، گیف متحرک بگیر', en: 'Scroll a page, get a GIF' },
  'lang.groupLabel': { fa: 'زبان', en: 'Language' },
  'lang.faAria': { fa: 'فارسی', en: 'Persian' },
  'lang.enAria': { fa: 'انگلیسی', en: 'English' },

  /* Page card */
  'page.checking': { fa: 'در حال بررسی صفحه…', en: 'Checking page…' },
  'page.wait': { fa: 'کمی صبر کن', en: 'Just a moment' },
  'page.fallback': { fa: 'صفحه', en: 'Page' },
  'page.local': { fa: 'صفحهٔ محلی', en: 'Local page' },
  'page.height': { fa: 'ارتفاع {px} پیکسل', en: 'height {px} px' },
  'page.frames': { fa: '{count} فریم', en: '{count} frames' },
  'page.failure.title': { fa: 'دسترسی به این صفحه ممکن نیست', en: 'Can’t access this page' },
  'page.failure.sub': {
    fa: 'یک سایت معمولی را باز کن و دوباره امتحان کن',
    en: 'Open a regular website and try again',
  },

  /* Preview + status */
  'preview.imgAlt': { fa: 'پیش‌نمایش آخرین فریم ضبط‌شده', en: 'Preview of the last captured frame' },
  'preview.placeholder': {
    fa: 'پیش‌نمایش زندهٔ ضبط اینجا نمایش داده می‌شود',
    en: 'Live recording preview appears here',
  },
  'pill.ready': { fa: 'آماده', en: 'Ready' },
  'pill.preparing': { fa: 'در حال آماده‌سازی', en: 'Preparing' },
  'pill.recording': { fa: 'در حال ضبط', en: 'Recording' },
  'pill.building': { fa: 'ساخت گیف', en: 'Building GIF' },
  'pill.done': { fa: 'آماده شد', en: 'Done' },
  'pill.error': { fa: 'خطا', en: 'Error' },
  'frame.badge.initial': { fa: 'فریم ۰ از ۰', en: 'Frame 0 of 0' },
  'frame.badge': { fa: 'فریم {current} از {total}', en: 'Frame {current} of {total}' },
  'status.startHint': { fa: 'برای شروع، دکمهٔ «ساخت گیف» را بزن.', en: 'Press “Create GIF” to start.' },
  'status.connecting': { fa: 'در حال اتصال به صفحه…', en: 'Connecting to the page…' },
  'status.checkingAgain': { fa: 'در حال بررسی دوبارهٔ صفحه…', en: 'Checking the page again…' },
  'status.unsupported': { fa: 'این صفحه پشتیبانی نمی‌شود.', en: 'This page isn’t supported.' },
  'status.preparing': {
    fa: 'در حال رفتن به بالای صفحه و اندازه‌گیری…',
    en: 'Moving to the top of the page and measuring…',
  },
  'status.recordingStart': { fa: 'از بالای صفحه شروع کردم…', en: 'Started from the top of the page…' },
  'status.lastFrame': { fa: 'آخرین فریم ثبت شد…', en: 'Last frame captured…' },
  'status.capturing': {
    fa: 'در حال گرفتن فریم {current} از {total}…',
    en: 'Capturing frame {current} of {total}…',
  },
  'status.finalizing': { fa: 'در حال فشرده‌سازی و ساخت گیف…', en: 'Compressing and building the GIF…' },
  'status.cancelling': { fa: 'در حال لغو ضبط و برگرداندن صفحه…', en: 'Cancelling recording and restoring the page…' },
  'status.cancelled': {
    fa: 'ضبط لغو شد و صفحه به حالت اول برگشت. هر وقت خواستی دوباره شروع کن.',
    en: 'Recording cancelled and the page was restored. Start again whenever you like.',
  },
  'status.captureFailed': { fa: 'ضبط کامل نشد؛ پیام پایین را ببین.', en: 'Recording didn’t complete; see the message below.' },

  /* Settings labels */
  'field.width': { fa: 'پهنای خروجی', en: 'Output width' },
  'field.width.aria': { fa: 'پهنای خروجی گیف', en: 'GIF output width' },
  'field.width.title': {
    fa: 'عرض اصلی یعنی اندازهٔ واقعی پنجرهٔ مرورگر بدون کوچک‌سازی',
    en: 'Original width uses the real browser window size without downscaling',
  },
  'option.width.480': { fa: '۴۸۰ پیکسل — سبک', en: '480 px — Light' },
  'option.width.640': { fa: '۶۴۰ پیکسل', en: '640 px' },
  'option.width.720': { fa: '۷۲۰ پیکسل — متعادل', en: '720 px — Balanced' },
  'option.width.960': { fa: '۹۶۰ پیکسل', en: '960 px' },
  'option.width.1080': { fa: '۱۰۸۰ پیکسل — پیشنهادی', en: '1080 px — Recommended' },
  'option.width.1280': { fa: '۱۲۸۰ پیکسل — بالا', en: '1280 px — High' },
  'option.width.1600': { fa: '۱۶۰۰ پیکسل — خیلی بالا', en: '1600 px — Very high' },
  'option.width.1920': { fa: '۱۹۲۰ پیکسل — حداکثر', en: '1920 px — Maximum' },
  'option.width.0': { fa: 'عرض اصلی — کامل', en: 'Original width — Full' },

  'field.step': { fa: 'گام اسکرول', en: 'Scroll step' },
  'field.step.aria': { fa: 'گام اسکرول', en: 'Scroll step' },
  'option.step.15': { fa: '۱۵٪ — فوق‌نرم', en: '15% — Ultra smooth' },
  'option.step.20': { fa: '۲۰٪ — خیلی نرم', en: '20% — Very smooth' },
  'option.step.25': { fa: '۲۵٪ — نرم', en: '25% — Smooth' },
  'option.step.35': { fa: '۳۵٪ — آرام', en: '35% — Gentle' },
  'option.step.50': { fa: '۵۰٪ — متعادل', en: '50% — Balanced' },
  'option.step.65': { fa: '۶۵٪ — سریع‌تر', en: '65% — Faster' },
  'option.step.80': { fa: '۸۰٪ — فشرده', en: '80% — Compact' },
  'option.step.100': { fa: '۱۰۰٪ — کمترین فریم', en: '100% — Fewest frames' },

  'field.speed': { fa: 'سرعت پخش', en: 'Playback speed' },
  'field.speed.aria': { fa: 'سرعت پخش گیف', en: 'GIF playback speed' },
  'option.speed.60': { fa: 'تند — ۶۰ms', en: 'Fast — 60 ms' },
  'option.speed.100': { fa: 'معمولی — ۱۰۰ms', en: 'Normal — 100 ms' },
  'option.speed.150': { fa: 'آرام — ۱۵۰ms', en: 'Relaxed — 150 ms' },
  'option.speed.220': { fa: 'خیلی آرام — ۲۲۰ms', en: 'Slow — 220 ms' },
  'option.speed.300': { fa: 'کند — ۳۰۰ms', en: 'Slower — 300 ms' },
  'option.speed.450': { fa: 'کندترین — ۴۵۰ms', en: 'Slowest — 450 ms' },

  'field.colors': { fa: 'کیفیت رنگ', en: 'Color quality' },
  'field.colors.aria': { fa: 'تعداد رنگ‌های گیف', en: 'Number of GIF colors' },
  'option.colors.256': { fa: '۲۵۶ رنگ — بهترین', en: '256 colors — Best' },
  'option.colors.128': { fa: '۱۲۸ رنگ — متعادل', en: '128 colors — Balanced' },
  'option.colors.64': { fa: '۶۴ رنگ — حجم کمتر', en: '64 colors — Smaller file' },

  'advanced.summary': { fa: 'تنظیمات بیشتر', en: 'More settings' },
  'field.hold': { fa: 'مکث روی فریم آخر', en: 'Pause on last frame' },
  'field.hold.aria': { fa: 'مدت مکث روی فریم آخر', en: 'How long to pause on the last frame' },
  'option.hold.0': { fa: 'بدون مکث', en: 'No pause' },
  'option.hold.500': { fa: 'نیم ثانیه', en: 'Half a second' },
  'option.hold.1000': { fa: 'یک ثانیه — پیشنهادی', en: 'One second — Recommended' },
  'option.hold.2000': { fa: 'دو ثانیه', en: 'Two seconds' },
  'option.hold.3000': { fa: 'سه ثانیه', en: 'Three seconds' },

  'field.settle': { fa: 'مکث پس از هر اسکرول (فرصت بارگذاری)', en: 'Pause after each scroll (loading time)' },
  'field.settle.aria': {
    fa: 'مکث پس از هر اسکرول برای بارگذاری کامل',
    en: 'Pause after each scroll to let content load',
  },
  'option.settle.300': { fa: 'سریع — ۳۰۰ms', en: 'Fast — 300 ms' },
  'option.settle.500': { fa: 'معمولی — ۵۰۰ms', en: 'Normal — 500 ms' },
  'option.settle.800': { fa: 'آرام — ۸۰۰ms', en: 'Relaxed — 800 ms' },
  'option.settle.1200': { fa: 'خیلی آرام — ۱۲۰۰ms', en: 'Slow — 1200 ms' },

  'toggle.dither': { fa: 'دیترینگ گرادیان (کیفیت رنگ بالاتر)', en: 'Gradient dithering (higher color quality)' },
  'toggle.loop': { fa: 'پخش حلقهٔ بی‌پایان', en: 'Loop forever' },
  'toggle.hideScrollbar': { fa: 'مخفی کردن اسکرول‌بار در گیف', en: 'Hide scrollbar in the GIF' },
  'toggle.restoreScroll': { fa: 'برگرداندن صفحه به جای اولش', en: 'Restore page scroll position' },
  'toggle.autoDownload': { fa: 'دانلود خودکار پس از ساخت', en: 'Auto-download after creation' },

  /* Estimate + buttons + hint */
  'estimate.loading': { fa: 'در حال محاسبهٔ تخمین…', en: 'Calculating estimate…' },
  'estimate.noScroll': {
    fa: 'این صفحه اسکرول ندارد؛ برای ساخت گیف متحرک باید صفحه بلندتر از پنجره باشد.',
    en: 'This page doesn’t scroll; the page must be taller than the window to create an animated GIF.',
  },
  'estimate.tooLong': {
    fa: 'صفحه خیلی بلند است: {frames} فریم لازم دارد (حداکثر {max} فریم). گام اسکرول را بیشتر کن یا از صفحهٔ کوتاه‌تری استفاده کن.',
    en: 'This page is too long: it needs {frames} frames (maximum {max} frames). Increase the scroll step or use a shorter page.',
  },
  'estimate.summary': {
    fa: 'تخمین: {frames} فریم • حدود {seconds} ثانیه',
    en: 'Estimate: {frames} frames • about {seconds} s',
  },
  'estimate.dimsSeparator': { fa: ' • ابعاد ', en: ' • size ' },
  'btn.create': { fa: 'ساخت گیف', en: 'Create GIF' },
  'btn.tryAgain': { fa: 'تلاش دوباره', en: 'Try again' },
  'btn.cancel': { fa: 'لغو ضبط', en: 'Cancel recording' },
  'btn.building': { fa: 'در حال ساخت…', en: 'Building…' },
  'btn.cancelling': { fa: 'در حال لغو…', en: 'Cancelling…' },
  'hint': {
    fa: 'تا پایان ضبط، این پنجره را باز نگه دار و روی صفحه کلیک نکن.',
    en: 'Keep this window open and don’t click the page until recording finishes.',
  },

  /* Result */
  'result.title': { fa: 'گیف آماده شد', en: 'GIF is ready' },
  'result.imgAlt': { fa: 'گیف ساخته‌شده از اسکرول صفحه', en: 'GIF created from the page scroll' },
  'result.frames': { fa: '{count} فریم', en: '{count} frames' },
  'result.readyNote': {
    fa: 'گیف آماده است؛ روی «دانلود گیف» بزن تا ذخیره شود.',
    en: 'The GIF is ready; click “Download GIF” to save it.',
  },
  'result.autoDownloaded': { fa: 'گیف ساخته و دانلود شد:', en: 'GIF created and downloaded:' },
  'result.downloadRestarted': { fa: 'دانلود دوباره شروع شد:', en: 'Download restarted:' },
  'result.downloadFailed': {
    fa: 'دانلود خودکار انجام نشد؛ روی دکمهٔ «دانلود گیف» بزن تا فایل ذخیره شود.',
    en: 'Auto-download failed; click “Download GIF” to save the file.',
  },
  'btn.download': { fa: 'دانلود گیف', en: 'Download GIF' },
  'btn.newGif': { fa: 'گیف جدید', en: 'New GIF' },

  /* Errors */
  'error.notScrollable': {
    fa: 'این صفحه اسکرول ندارد؛ برای ساخت گیف متحرک باید محتوای صفحه بلندتر از پنجره باشد.',
    en: 'This page doesn’t scroll; the page content must be taller than the window to create an animated GIF.',
  },
  'error.tooManyFrames': {
    fa: 'صفحه خیلی بلند است و بیش از {max} فریم لازم دارد. گام اسکرول را بیشتر کن.',
    en: 'This page is too long and needs more than {max} frames. Increase the scroll step.',
  },
  'error.noActiveTab': {
    fa: 'تب فعالی پیدا نشد. یک تب معمولی باز کن و دوباره امتحان کن.',
    en: 'No active tab found. Open a regular tab and try again.',
  },
  'error.activeTabPermission': {
    fa: 'دسترسی موقت به این تب داده نشد. پنجرهٔ افزونه را ببند و دوباره باز کن.',
    en: 'Temporary access to this tab wasn’t granted. Close the extension popup and open it again.',
  },
  'error.fileAccess': {
    fa: 'برای صفحه‌های محلی (file://) اجازهٔ دسترسی داده نشده. در صفحهٔ افزونه‌ها (chrome://extensions یا edge://extensions) جزئیات WebGif را باز کن و گزینهٔ «Allow access to file URLs» را روشن کن.',
    en: 'Access to local pages (file://) isn’t allowed. Open the extensions page (chrome://extensions or edge://extensions), open WebGif details, and enable “Allow access to file URLs”.',
  },
  'error.unsupportedPage': {
    fa: 'این صفحه اجازهٔ ضبط نمی‌دهد. صفحه‌های داخلی مرورگر (chrome:// یا edge://)، فروشگاه‌های افزونه و برخی صفحات خاص پشتیبانی نمی‌شوند؛ یک سایت معمولی را باز کن.',
    en: 'This page can’t be recorded. Internal browser pages (chrome:// or edge://), extension stores, and some special pages aren’t supported; open a regular website.',
  },
  'error.captureQuota': {
    fa: 'مرورگر اجازهٔ عکس‌گرفتن پشت‌سرهم را نداد. چند لحظه صبر کن و دوباره امتحان کن.',
    en: 'The browser refused back-to-back captures. Wait a moment and try again.',
  },
  'error.connectionLost': {
    fa: 'ارتباط با صفحه قطع شد؛ ممکن است تب بسته شده یا صفحه عوض شده باشد. صفحه را دوباره باز کن و افزونه را اجرا کن.',
    en: 'Lost connection to the page; the tab may have been closed or navigated. Reopen the page and run the extension again.',
  },
  'error.worker': {
    fa: 'ساخت گیف با خطا روبه‌رو شد ({detail}). دوباره امتحان کن.',
    en: 'Creating the GIF failed ({detail}). Please try again.',
  },
  'error.generic': { fa: 'خطایی رخ داد: {detail}', en: 'Something went wrong: {detail}' },
  'error.unknown': { fa: 'خطای ناشناخته', en: 'Unknown error' },
};

/** Normalize a stored/requested language code; returns null for anything unknown. */
export function normalizeLang(value) {
  if (typeof value !== 'string') return null;
  const code = value.trim().toLowerCase();
  if (code === 'fa' || code.startsWith('fa-') || code === 'persian') return 'fa';
  if (code === 'en' || code.startsWith('en-')) return 'en';
  return null;
}

/**
 * Pick the popup language: an explicit saved choice wins; otherwise follow the
 * browser UI language (Persian -> fa, English -> en); anything else -> fallback.
 */
export function pickLang(saved, browserLang, fallback = 'en') {
  const explicit = normalizeLang(saved);
  if (explicit) return explicit;
  const browser = normalizeLang(browserLang);
  if (browser) return browser;
  return fallback === 'fa' ? 'fa' : 'en';
}

export function dirFor(lang) {
  return lang === 'en' ? 'ltr' : 'rtl';
}

export function num(lang, value, { grouped = true } = {}) {
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value ?? '');
  const locale = lang === 'en' ? 'en-US' : 'fa-IR';
  return n.toLocaleString(locale, { useGrouping: grouped });
}

/** Translate `key` into `lang`, replacing {placeholders} from `params`. */
export function t(lang, key, params = {}) {
  const entry = MESSAGES[key];
  if (!entry) return key;
  const template = lang === 'en' ? entry.en : entry.fa;
  return template.replace(/\{(\w+)\}/g, (_, name) =>
    params && params[name] !== undefined && params[name] !== null ? String(params[name]) : ''
  );
}

/** Read-only view used by tests/audits. */
export function messageKeys() {
  return Object.keys(MESSAGES);
}

export function getMessage(lang, key) {
  const entry = MESSAGES[key];
  return entry ? (lang === 'en' ? entry.en : entry.fa) : undefined;
}
