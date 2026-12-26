# انتشار WebGif در Microsoft Edge Add-ons — بررسی و چک‌لیست

تاریخ بررسی: ۲۰۲۶-۱۲-۲۶ — بر اساس مستندات رسمی Microsoft Learn و گزارش‌های کاربران در ۲۰۲۶.

## خلاصهٔ پاسخ

| سؤال | پاسخ |
| --- | --- |
| ثبت‌نام در برنامهٔ Edge Add-ons پول می‌خواهد؟ | **نه.** «هیچ هزینهٔ ثبت‌نامی برای ارسال افزونه به برنامهٔ Microsoft Edge وجود ندارد.» هیچ مبلغ یا کارت بانکی هم در فرم ثبت خواسته نمی‌شود. |
| احراز هویت با مدارک هویتی (پاسپورت/کارت ملی + سلفی) لازم است؟ | **برای حساب Individual در برنامهٔ Edge، طبق مستندات نه.** مستندات می‌گویند بررسی حساب Individual کوتاه‌تر است و «شامل بررسی در دسترس بودن نام نمایشی ناشر» می‌شود. فرآیند «کارت شناسایی دولتی + سلفی» مربوط به مسیر جدید **Microsoft Store برای اپ‌های ویندوز** (`storedeveloper.microsoft.com`) است، نه افزونه‌های Edge. |
| پس چه چیزی لازم است؟ | یک **حساب شخصی مایکروسافت (MSA)** مثل Outlook/Live/Hotmail، یا **حساب شخصی GitHub** (که هنگام ورود به Partner Center برایتان MSA می‌سازد). حساب کاری/تحصیلی (work/school) پشتیبانی نمی‌شود. ایمیل/تلفن عادی حساب هم باید تأیید شود. |
| کارت بانکی؟ | **هیچ‌جا در ثبت و انتشار Edge Add-ons کارت بانکی نمی‌خواهد.** |
| نکتهٔ مهم — کشور/منطقه | در فرم ثبت باید **کشور/منطقه** انتخاب شود و بعد از ثبت **قابل تغییر نیست**. طبق فهرست رسمی مورد ارجاع تیم Edge، **ایران در فهرست کشورهای پشتیبانی‌شده نیست**. پس با کشور ایران ثبت رسمی ممکن نیست و انتخاب کشور غیرواقعی خلاف شرایط مایکروسافت است (ریسک بلاک دائمی حساب). |
| ریسک دیگر | مایکروسافت یک بررسی خودکار Trust دارد که ممکن است ثبت را با پیام «Microsoft runs on trust … your request was blocked» (کد `715-123225`) رد کند. گزارش‌های ۲۰۲۶ می‌گویند ورود با **GitHub** به‌جای MSA در بعضی موارد این بلاک را دور زده است. |

**نتیجه:** «رایگان و بدون کارت» بله؛ «بدون احراز هویت هویتی» برای Individual بله (طبق مستندات)؛ ولی **بدون حساب MSA/GitHub و بدون کشور پشتیبانی‌شده ممکن نیست** و ایران در فهرست نیست.

## منابع

- Register as a Microsoft Edge extension developer — <https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/create-dev-account> (به‌روزرسانی 2025-12-19)
- Register and sign in to Partner Center using a GitHub account — <https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/github> (2025-06-25)
- Publish a Microsoft Edge extension — <https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension> (به‌روزرسانی 2026-08-12)
- Port a Chrome extension to Microsoft Edge — <https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/port-chrome-extension>
- Supported publisher countries and regions — <https://learn.microsoft.com/en-us/partner-center/marketplace-offers/supported-countries-regions> (به‌روزرسانی 2026-04-16؛ همین لینک را همکار تیم Edge در GitHub issue #737 در ۳۰ سپتامبر ۲۰۲۶ به‌عنوان فهرست کشورهای مجاز ثبت معرفی کرده)
- مسیر رایگان Store ویندوز (با ID + سلفی) — <https://learn.microsoft.com/en-us/windows/apps/publish/whats-new-individual-developer>
- بلاک ثبت Edge با کد 715-123225 و راه‌حل GitHub — Microsoft Q&A و `microsoft/MicrosoftEdge-Extensions` issues #767، #863، Q&A 6054935/5895062 (۲۰۲۶)

## مراحل انتشار (وقتی حساب و کشور مجاز باشد)

1. ورود به Partner Center: <https://partner.microsoft.com/dashboard/microsoftedge/public/login>
2. تکمیل فرم Edge Developer Account Registration: کشور/منطقه، نوع حساب Individual، Publisher display name (حداکثر ۵۰ کاراکتر)، اطلاعات تماس، پذیرش قرارداد توسعه‌دهنده.
3. تأیید ایمیل و بررسی ثبت (چند روز کاری).
4. **Create new extension** و آپلود zip با `manifest.json` در ریشه.
5. **Availability:** Public یا Hidden، انتخاب بازارها.
6. **Properties:** دسته‌بندی (پیشنهاد: Productivity)، وب‌سایت (اختیاری)، اطلاعات پشتیبانی.
7. **Privacy:** هدف واحد، توجیه هر مجوز، «آیا از کد راه دور استفاده می‌کنید؟ ← نه»، اعلام اینکه هیچ داده‌ای جمع نمی‌شود، لینک سیاست حریم خصوصی (اگر داده‌ای جمع می‌شود اجباری؛ داشتنش برای هر افزونه‌ای امن‌تر است).
8. **Store listings:** توضیح ≥ ۲۵۰ کاراکتر، لوگوی ۳۰۰×۳۰۰ (حداقل ۱۲۸×۱۲۸)، اسکرین‌شات‌ها ۶۴۰×۴۸۰ یا ۱۲۸۰×۸۰۰ (اختیاری، حداکثر ۶)، تایل‌های تبلیغاتی (اختیاری).
9. **Notes for certification:** مراحل تست برای بازبین‌ها.
10. **Publish** → بررسی گواهی حداکثر ۷ روز کاری → وضعیت **In the Store**.

## گزینه‌های واقع‌بینانه برای کاربر ساکن ایران

1. **توزیع مستقیم بدون استور:** فایل zip در GitHub Releases یا سایت؛ کاربر در `edge://extensions` حالت Developer mode را روشن می‌کند و با **Load unpacked** نصب می‌کند. هزینه و حساب نمی‌خواهد، ولی در استور دیده نمی‌شود.
2. **اگر واقعاً اقامت یا شرکت ثبت‌شده در کشور مجاز دارید:** با همان کشور ثبت کنید؛ اطلاعات باید واقعی باشد.
3. **انتشار از طریق ناشر همکار** در کشور مجاز (با رعایت قوانین هر دو طرف).
4. توصیه نمی‌شود: انتخاب کشور غیرواقعی/VPN برای دور زدن — نقض شرایط مایکروسافت و ریسک بلاک شدن؛ ضمن اینکه سرویس‌های مایکروسافت طبق پاسخ‌های رسمی پشتیبانی در ایران در دسترس قانونی نیستند.

## وضعیت WebGif نسبت به الزامات Edge

| مورد | وضعیت |
| --- | --- |
| Manifest V3 | ✅ |
| `manifest.json` در ریشهٔ zip (`dist/webgif-1.2.0.zip`) | ✅ بررسی شد |
| بدون `update_url` | ✅ |
| بدون کلمهٔ Chrome در نام/توضیح مانیفست | ✅ |
| رابط دوزبانهٔ فارسی/انگلیسی با کلید `FA | EN` در بالای پاپ‌آپ (ذخیرهٔ انتخاب، پیش‌فرض از زبان مرورگر) | ✅ نسخهٔ ۱٫۲٫۰ |
| نام/توضیح/عنوان آیکون محلی‌شده در `_locales/fa` و `_locales/en` | ✅ (Partner Center دو ردیف زبان fa و en نشان می‌دهد؛ برای هر دو توضیح و لوگو لازم است) |
| آیکون ۱۲۸×۱۲۸ (و ۱۶/۳۲/۴۸) | ✅ |
| مجوزها حداقلی: `activeTab`, `scripting`, `storage`, `downloads`، بدون `host_permissions` | ✅ |
| APIها در Edge پشتیبانی می‌شوند (`tabs.captureVisibleTab`, `scripting`, `storage.local`, `downloads`, `runtime.connect`) | ✅ |
| بدون کد راه دور و بدون ارسال داده (همه‌چیز محلی) | ✅ |
| `minimum_chrome_version: "111"` | ✅ در فهرست فیلدهای پشتیبانی‌شدهٔ Edge است |
| لوگوی فروشگاه ۳۰۰×۳۰۰ | ✅ ساخته شد: `docs/edge/logo-300.png` |
| متن فروشگاه (توضیح ≥ ۲۵۰ کاراکتر، هدف واحد، توجیه مجوزها، یادداشت تست) | ✅ پیش‌نویس: `docs/edge/store-listing.md` |
| سیاست حریم خصوصی | ✅ میزبانی شد: <https://notoriusp.github.io/webgif/edge/privacy-policy.html> (منبع: `docs/edge/privacy-policy.html`؛ صفحهٔ معرفی: <https://notoriusp.github.io/webgif/>) |
| اسکرین‌شات‌های ۱۲۸۰×۸۰۰ یا ۶۴۰×۴۸۰ | ✅ ساخته شد: `docs/edge/edge-screenshot-1.png`، `edge-screenshot-2.png` و `edge-screenshot-en.png` (کامپوزیت ۱۲۸۰×۸۰۰ از نماهای واقعی نسخهٔ ۱٫۲٫۰؛ با `python tools/make_store_shots.py` بازتولید می‌شوند) |
| پیام‌های UI: اشاره به `chrome://extensions` و «فروشگاه کروم» | ✅ اصلاح شد: حالا هم `chrome://extensions` و هم `edge://extensions` و «فروشگاه‌های افزونه» به‌صورت خنثی ذکر می‌شوند (فارسی و انگلیسی) |
| حساب Partner Center با کشور مجاز | ❌ مانع اصلی برای ایران |

## فایل‌های آماده‌شده برای انتشار

- `docs/edge/logo-300.png` — لوگوی فروشگاه ۳۰۰×۳۰۰ (از مستر ۱۰۲۴ آیکون‌ها)
- `docs/edge/edge-screenshot-1.png` — اسکرین‌شات ۱۲۸۰×۸۰۰ (پاپ‌آپ روشن + حالت ضبط، فارسی)
- `docs/edge/edge-screenshot-2.png` — اسکرین‌شات ۱۲۸۰×۸۰۰ (نتیجهٔ گیف + تنظیمات بیشتر، فارسی)
- `docs/edge/edge-screenshot-en.png` — اسکرین‌شات ۱۲۸۰×۸۰۰ برای ردیف انگلیسی (رابط EN)
- `docs/edge/store-listing.md` — متن‌های آمادهٔ Partner Center (توضیح فارسی/انگلیسی، هدف واحد، توجیه مجوزها، پاسخ‌های Privacy، تگ‌های جست‌وجو، یادداشت گواهی)
- `docs/edge/privacy-policy.html` — نسخهٔ HTML دوزبانهٔ سیاست حریم خصوصی (روی GitHub Pages زنده است: <https://notoriusp.github.io/webgif/edge/privacy-policy.html>)
- `docs/edge/privacy-policy.md` — متن مرجع سیاست حریم خصوصی دوزبانه
- `tools/make_store_shots.py` — بازتولید اسکرین‌شات‌های فروشگاه
- `dist/webgif-1.2.0.zip` — بستهٔ آمادهٔ آپلود (شامل `_locales` و `lib/i18n.js`)
- مخزن GitHub: <https://github.com/NotoriusP/webgif> (شامل افزونه، مستندات و ریلیز `v1.2.0`)

## قدم‌های بعدی پیشنهادی

- گذاشتن URL سیاست حریم خصوصی (<https://notoriusp.github.io/webgif/edge/privacy-policy.html>) در Partner Center → Privacy → Privacy policy URL، سپس Store listings → Publish.
- تصمیم دربارهٔ مسیر توزیع (استور با کشور مجاز یا توزیع مستقیم).

## راهنمای سریع ثبت‌نام با GitHub (برای کاربر)

1. به <https://partner.microsoft.com/dashboard/microsoftedge/public/login> برو.
2. در صفحهٔ ورود، **Sign-in options** را بزن و **Sign in with GitHub** را انتخاب کن؛ حساب GitHub شخصی (نه کاری) و اجازهٔ Authorize Microsoft-corp.
3. Partner Center خودکار یک حساب مایکروسافت (MSA) برایت می‌سازد و وارد می‌شود.
4. اگر فرم **Microsoft Edge Developer Account Registration** نیامد: Account settings → Programs → کارت Microsoft Edge → Get started.
5. فرم: Account country/region (کشوری که واقعاً در آن اقامت/کسب‌وکار داری — بعداً قابل تغییر نیست)، Account type = **Individual**، Publisher display name (حداکثر ۵۰ کاراکتر، باید آزاد باشد)، Contact info، تیک پذیرش قرارداد، **Finish**.
6. ایمیل تأیید می‌آید؛ بعد از تأیید، از داشبورد Edge گزینهٔ **Create new extension** و آپلود `dist/webgif-1.2.0.zip`.
