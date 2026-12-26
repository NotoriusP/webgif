# متن‌های آمادهٔ Store Listing برای WebGif (Edge Add-ons)

> این‌ها را در Partner Center جای‌گذاری کنید. اگر Partner Center یک ردیف زبان پیش‌فرض نشان می‌دهد (معمولاً English (United States) چون مانیفست `default_locale` ندارد)، نسخهٔ انگلیسی را در همان ردیف بگذارید و متن فارسی را در ردیف fa قرار دهید؛ یا اگر فقط یک ردیف دارید، متن انگلیسی را بگذارید چون بازبین‌ها انگلیسی می‌خوانند. نام و توضیح کوتاه از مانیفست خوانده می‌شوند و در Partner Center قابل‌ویرایش نیستند.

## از مانیفست (خودکار)

نسخهٔ ۱٫۲٫۰ نام، توضیح کوتاه و عنوان آیکون را از `_locales` می‌خواند؛ Partner Center به‌احتمال زیاد دو ردیف زبان **fa** و **en** نشان می‌دهد و برای هر دو ردیف، **Description** (≥ ۲۵۰ کاراکتر) و **Extension logo** لازم است. متن هر دو زبان پایین آماده است؛ اسکرین‌شات‌ها را هم می‌توانی برای ردیف انگلیسی با `docs/edge/edge-screenshot-en.png` بگذاری.

- **Extension name (fa):** WebGif — گیف اسکرول صفحه
- **Short description (fa):** صفحه را از بالا تا پایین اسکرول می‌کند، از هر مرحله عکس می‌گیرد و در پایان یک گیف متحرک می‌سازد.
- **Extension name (en):** WebGif — Page Scroll GIF
- **Short description (en):** Scrolls a page from top to bottom, captures a frame at each step, and turns the whole scroll into an animated GIF.

## Full description (English)

WebGif turns the scroll of any webpage into a complete animated GIF. Open a long article, a landing page, or a changelog, click the WebGif icon, press one button, and the page scrolls from top to bottom while frames are captured at every step. At the end the frames are assembled into a single looping GIF and saved to your Downloads folder.

Features:
- Automatic top-to-bottom scrolling with even steps, so no section is skipped
- High-quality output: width up to 1920 px or the original window width, up to 256 colors per frame, and optional Floyd–Steinberg dithering for smooth gradients
- Slow and smooth motion options: scroll step from 15% to 100% of the window height, playback delay up to 450 ms per frame, and configurable settle time after each scroll for lazy-loaded content
- Live preview of captured frames, progress bar, and frame counter
- Encoding runs in a background Web Worker, so the popup stays responsive
- Optional scrollbar hiding, automatic restoration of the page's original scroll position, and one-shot or infinite looping
- Safe cancel: stopping or even closing the popup restores the page to its previous state
- Clear messages for pages that cannot be captured (such as internal browser pages) or have no scrollable content

Privacy: WebGif works entirely on your device. Captured frames never leave the browser, the GIF is encoded locally, and the extension has no servers, no analytics, and no network requests. It requests only four permissions: activeTab, scripting, storage, and downloads.

Note: keep the popup open until recording finishes; Chromium limits visible-tab captures to about two per second, so recording a long page takes a little time.

## توضیح کامل (فارسی)

WebGif اسکرول صفحه را به یک گیف متحرک کامل تبدیل می‌کند. یک مقالهٔ طولانی، صفحهٔ فرود یا صفحهٔ تغییرات را باز کنید، روی آیکون WebGif بزنید و دکمهٔ «ساخت گیف» را فشار دهید؛ صفحه از بالا تا پایین اسکرول می‌شود، از هر مرحله عکس گرفته می‌شود و در پایان همهٔ فریم‌ها به یک گیف حلقوی تبدیل و در پوشهٔ Downloads ذخیره می‌شوند.

امکانات:
- اسکرول خودکار از بالا تا پایین با فاصله‌های یکنواخت، بدون جا افتادن بخش‌های میانی
- خروجی باکیفیت: عرض تا ۱۹۲۰ پیکسل یا عرض اصلی پنجره، پالت اختصاصی هر فریم تا ۲۵۶ رنگ و دیترینگ فلوید–اشتاینبرگ برای گرادیان‌های نرم
- حرکت آرام و نرم: گام اسکرول از ۱۵٪ تا ۱۰۰٪ ارتفاع پنجره، سرعت پخش تا ۴۵۰ میلی‌ثانیه برای هر فریم و مکث قابل‌تنظیم پس از هر اسکرول برای بارگذاری محتوای تنبل
- پیش‌نمایش زندهٔ فریم‌ها، نوار پیشرفت و شمارندهٔ فریم
- فشرده‌سازی گیف در Web Worker جداگانه؛ رابط کاربری هنگام کار فریز نمی‌شود
- مخفی‌کردن اختیاری اسکرول‌بار، برگرداندن خودکار صفحه به موقعیت اولیه و پخش یک‌باره یا بی‌پایان
- توقف امن: با لغو ضبط یا حتی بستن پنجرهٔ افزونه، صفحه به حالت قبل برمی‌گردد
- پیام‌های روشن برای صفحه‌های غیرقابل‌ضبط (مثل صفحات داخلی مرورگر) یا صفحه‌های بدون اسکرول

حریم خصوصی: WebGif کاملاً روی دستگاه شما کار می‌کند. فریم‌های گرفته‌شده از مرورگر خارج نمی‌شوند، گیف به‌صورت محلی رمزگذاری می‌شود و افزونه هیچ سرور، تحلیلی یا درخواست شبکه‌ای ندارد. فقط چهار مجوز درخواست می‌شود: activeTab، scripting، storage و downloads.

نکته: تا پایان ضبط پنجرهٔ افزونه را باز نگه دارید؛ کرومیوم عکس‌گرفتن از تب فعال را به حدود دو بار در ثانیه محدود می‌کند، بنابراین ضبط صفحه‌های طولانی کمی زمان می‌برد.

## Single purpose (Privacy page)

**EN:** Build an animated GIF of a webpage's scroll by capturing frames while the page is scrolled from top to bottom.

**FA:** ساخت یک گیف متحرک از اسکرول صفحهٔ وب با گرفتن فریم در حین اسکرول از بالا تا پایین.

## Permission justifications (Privacy page)

| Permission | Justification to paste |
| --- | --- |
| `activeTab` | Needed when the user clicks the WebGif toolbar button to access the currently active tab, inject the scrolling script, and capture the visible page area. No persistent access to websites is requested. |
| `scripting` | Needed to inject `content.js` into the active tab to scroll the page step by step, temporarily hide the scrollbar while capturing, detect whether the page is scrollable, and restore the original scroll position afterwards. |
| `storage` | Needed to store the user's capture settings (output width, scroll step, playback speed, color count, dithering, pauses, loop, scrollbar and restore options) locally via `chrome.storage.local`, so they persist between popup sessions. |
| `downloads` | Needed to save the finished animated GIF file to the user's Downloads folder. |

## Privacy page answers

- **Are you using remote code?** No, I am not using remote code.
- **What user data do you plan to collect?** None — no personal data, no browsing history, no page content, no analytics. Page frames and the GIF are processed only locally in the browser and are never transmitted.
- **Privacy policy URL:** `https://notoriusp.github.io/webgif/edge/privacy-policy.html` (صفحهٔ HTML دوزبانه روی GitHub Pages؛ منبع: `docs/edge/privacy-policy.html`)

## Properties (پیشنهادی)

- **Category:** Productivity (اگر Developer Tools را مرتبط‌تر دیدید، همان)
- **Mature content:** No
- **Support contact:** ایمیل یا صفحهٔ Issues مخزن GitHub شما
- **Website:** اختیاری — صفحهٔ معرفی افزونه یا همان مخزن

## Search terms (حداکثر ۷ عبارت، هر کدام ۳۰ کاراکتر، مجموعاً ۲۱ کلمه)

`gif`, `scroll`, `page capture`, `animated gif`, `screen recorder`, `screenshot`, `گیف اسکرول`

## Notes for certification (برای بازبین‌ها)

> WebGif is a fully local extension. It scrolls the active page, captures frames,
> and builds the animated GIF in the browser using a Web Worker. No data leaves
> the device; no account, login, or remote code is involved.
>
> How to test:
> 1. Open any long public article page (e.g., a Wikipedia article).
> 2. Click the WebGif toolbar icon.
> 3. Keep the default settings and click "Create GIF" (in Persian UI: «ساخت گیف»).
>    After a few seconds the GIF downloads automatically and appears in the popup.
> 4. Optional: use the FA/EN switch at the top of the popup to change the UI
>    language; the choice is saved locally.
>
> Permissions:
> - activeTab / scripting: scroll and capture the active tab only after the user
>   clicks the extension button.
> - storage: save settings and the chosen UI language locally.
> - downloads: save the finished GIF to the Downloads folder.
>
> No login or test account is required.

## چیزهایی که باید قبل از ارسال آماده شود

- [x] لوگوی فروشگاه: `docs/edge/logo-300.png` (۳۰۰×۳۰۰) — برای هر دو ردیف fa و en
- [x] اسکرین‌شات‌های ۱۲۸۰×۸۰۰: `docs/edge/edge-screenshot-1.png`، `edge-screenshot-2.png` (فارسی) و `edge-screenshot-en.png` (انگلیسی)
- [x] پیش‌نویس سیاست حریم خصوصی: `docs/edge/privacy-policy.md`
- [x] میزبانی عمومی سیاست حریم خصوصی: `docs/edge/privacy-policy.html` روی GitHub Pages → <https://notoriusp.github.io/webgif/edge/privacy-policy.html> (صفحهٔ معرفی: <https://notoriusp.github.io/webgif/>؛ مخزن: <https://github.com/NotoriusP/webgif>)
- [ ] گذاشتن URL سیاست حریم خصوصی در Partner Center → Privacy → Privacy policy URL
- [ ] جای‌گذاری توضیح‌ها و توجیه مجوزها در Partner Center (برای هر دو ردیف زبان؛ توجیه مجوزها انگلیسی نوشته شده و برای هر دو ردیف قابل استفاده است)
- [ ] آپلود `dist/webgif-1.2.0.zip`
