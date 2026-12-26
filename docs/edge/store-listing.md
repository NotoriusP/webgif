# متن‌های آمادهٔ Store Listing برای WebGif (Edge Add-ons)

> این‌ها را در Partner Center جای‌گذاری کنید. اگر Partner Center یک ردیف زبان پیش‌فرض نشان می‌دهد (معمولاً English (United States) چون مانیفست `default_locale` ندارد)، نسخهٔ انگلیسی را در همان ردیف بگذارید و متن فارسی را در ردیف fa قرار دهید؛ یا اگر فقط یک ردیف دارید، متن انگلیسی را بگذارید چون بازبین‌ها انگلیسی می‌خوانند. نام و توضیح کوتاه از مانیفست خوانده می‌شوند و در Partner Center قابل‌ویرایش نیستند.

## از مانیفست (خودکار)

نسخهٔ ۱٫۲٫۰ نام، توضیح کوتاه و عنوان آیکون را از `_locales` می‌خواند؛ Partner Center به‌احتمال زیاد دو ردیف زبان **fa** و **en** نشان می‌دهد و برای هر دو ردیف، **Description** (≥ ۲۵۰ کاراکتر) و **Extension logo** لازم است. متن هر دو زبان پایین آماده است؛ اسکرین‌شات‌ها را هم می‌توانی برای ردیف انگلیسی با `docs/edge/edge-screenshot-en.png` بگذاری.

- **Extension name (fa):** WebGif — گیف اسکرول صفحه
- **Short description (fa):** صفحه را از بالا تا پایین اسکرول می‌کند، از هر مرحله عکس می‌گیرد و در پایان یک گیف متحرک می‌سازد.
- **Extension name (en):** WebGif — Page Scroll GIF
- **Short description (en):** Scrolls a page from top to bottom, captures a frame at each step, and turns the whole scroll into an animated GIF.

## Full description (English)

WebGif turns a long webpage into an animated GIF. Open the page you want to capture, click the WebGif icon, and select "Create GIF". The extension then scrolls the page from top to bottom, taking a screenshot at each step, and stitches the frames into a single GIF file, which is saved to your Downloads folder.

You don't have to stick with the default settings. You can change how far the page scrolls between frames (from 15% to 100% of the window height), how fast the GIF plays back (up to 450 ms per frame), and whether it plays once or loops. Output quality is adjustable too: a width from 480 to 1920 pixels or the window's original width, up to 256 colors in each frame, and optional dithering for smoother color transitions on pages with gradients. If a page loads more content as you scroll, you can add a pause after each step so the new content has time to appear. There's also an option to hide the scrollbar while recording, so it doesn't show up in the GIF.

While recording, you can see a preview of the frames captured so far, a progress bar, and a frame counter, so you always know where the recording has reached. If you change your mind midway, cancel the recording or simply close the popup — the page is automatically returned to where it was before. On pages that can't be captured, such as internal browser pages or pages with nothing to scroll, WebGif shows a clear message explaining why recording didn't start.

Everything happens locally in your browser. The captured frames never leave your device, the GIF is encoded on the spot in the background so the popup stays responsive, and there are no servers, accounts, ads, or tracking. WebGif only asks for the permissions it needs: access to the current tab when you click the button, permission to scroll and capture that tab, local storage for your settings, and permission to save the finished GIF to your Downloads folder.

One small thing to keep in mind: keep the popup open until recording finishes. Browsers limit how often a visible tab can be captured — about twice a second — so recording a very long page takes a little while.

## توضیح کامل (فارسی)

وب‌گیف صفحه‌های وب طولانی را به یک گیف متحرک تبدیل می‌کند. صفحه را باز کنید، روی آیکون وب‌گیف بزنید و «ساخت گیف» را انتخاب کنید؛ افزونه صفحه را از بالا تا پایین اسکرول می‌کند، در هر مرحله از بخش دیده‌شده عکس می‌گیرد و در پایان همه عکس‌ها را در یک فایل گیف کنار هم می‌گذارد. فایل نهایی در پوشه دانلودهای شما ذخیره می‌شود.

لازم نیست تنظیمات پیش‌فرض بماند. می‌توانید مشخص کنید اسکرول با چه فاصله‌ای انجام شود، گیف با چه سرعتی پخش شود و یک بار پخش شود یا پشت سر هم تکرار شود. کیفیت خروجی هم قابل تنظیم است: عرض گیف از ۴۸۰ تا ۱۹۲۰ پیکسل یا برابر با عرض اصلی پنجره، با حداکثر ۲۵۶ رنگ، و گزینه دیترینگ برای نرم‌تر شدن تغییر رنگ‌ها در صفحه‌هایی با پس‌زمینه‌های گرادیانی. اگر صفحه هنگام اسکرول محتوای تازه نشان می‌دهد، می‌توانید بین هر حرکت مکث بگذارید تا محتوای تازه فرصت بارگذاری داشته باشد. اگر نمی‌خواهید نوار اسکرول در عکس‌ها دیده شود، می‌توانید آن را موقع ضبط موقت پنهان کنید.

موقع ضبط، پیش‌نمایش عکس‌های گرفته‌شده و پیشرفت کار را می‌بینید و می‌دانید ضبط کجای صفحه رسیده است. اگر وسط کار نظرتان عوض شد، کافی است ضبط را لغو کنید یا پنجره افزونه را ببندید؛ صفحه به‌صورت خودکار به موقعیت قبلی‌اش برمی‌گردد. در صفحه‌هایی مثل صفحات داخلی مرورگر که ضبط آن‌ها ممکن نیست، افزونه پیام روشنی می‌دهد که چرا ضبط شروع نشده است.

اطلاعات شما روی دستگاه خودتان می‌ماند. گرفتن عکس از صفحه و ساختن گیف همه داخل مرورگر انجام می‌شود و هیچ فایلی به سروری فرستاده نمی‌شود؛ افزونه حساب کاربری، تبلیغ یا ردیابی هم ندارد. دسترسی آن هم به تب فعلی، ذخیره تنظیمات شما و دانلود گیف نهایی محدود است.

یک نکته کوچک: تا وقتی ضبط تمام نشده، پنجره افزونه را باز نگه دارید. مرورگر گرفتن عکس از صفحه را محدود کرده است و به همین دلیل ضبط یک صفحه خیلی طولانی کمی طول می‌کشد.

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

WebGif is a fully local extension. It scrolls the active page, captures frames while scrolling, and builds the animated GIF entirely in the browser. No data leaves the device, and there is no account, login, or remote code.

How to test:
1. Open any long public article page (for example, a Wikipedia article).
2. Click the WebGif icon in the toolbar.
3. Keep the default settings and click "Create GIF" (in the Persian UI: «ساخت گیف»). The page scrolls automatically; after a few seconds the finished GIF is downloaded to the Downloads folder and shown in the popup.
4. Optional: use the FA/EN switch at the top of the popup to change the interface language. The choice is saved locally.

Permissions:
- activeTab / scripting: scroll and capture the active tab, only after the user clicks the extension button.
- storage: save settings and the chosen interface language locally.
- downloads: save the finished GIF to the Downloads folder.

No login or test account is required.

## چیزهایی که باید قبل از ارسال آماده شود

- [x] لوگوی فروشگاه: `docs/edge/logo-300.png` (۳۰۰×۳۰۰) — برای هر دو ردیف fa و en
- [x] اسکرین‌شات‌های ۱۲۸۰×۸۰۰: `docs/edge/edge-screenshot-1.png`، `edge-screenshot-2.png` (فارسی) و `edge-screenshot-en.png` (انگلیسی)
- [x] پیش‌نویس سیاست حریم خصوصی: `docs/edge/privacy-policy.md`
- [x] میزبانی عمومی سیاست حریم خصوصی: `docs/edge/privacy-policy.html` روی GitHub Pages → <https://notoriusp.github.io/webgif/edge/privacy-policy.html> (صفحهٔ معرفی: <https://notoriusp.github.io/webgif/>؛ مخزن: <https://github.com/NotoriusP/webgif>)
- [ ] گذاشتن URL سیاست حریم خصوصی در Partner Center → Privacy → Privacy policy URL
- [ ] جای‌گذاری توضیح‌ها و توجیه مجوزها در Partner Center (برای هر دو ردیف زبان؛ توجیه مجوزها انگلیسی نوشته شده و برای هر دو ردیف قابل استفاده است)
- [ ] آپلود `dist/webgif-1.2.0.zip`
