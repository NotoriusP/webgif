# WebGif — Turn a webpage scroll into an animated GIF

<p align="center">
  <img alt="Version 1.2.0" src="https://img.shields.io/badge/version-1.2.0-blue">
  <img alt="MIT license" src="https://img.shields.io/badge/license-MIT-green">
  <img alt="Manifest V3" src="https://img.shields.io/badge/Manifest-V3-lightgrey">
  <img alt="Privacy: 100% local" src="https://img.shields.io/badge/privacy-100%25%20local-brightgreen">
</p>

<p align="center"><a href="README.md">فارسی</a> | <strong>English</strong></p>

A browser extension for Chromium-based browsers (Manifest V3) — Chrome and Edge — that scrolls a page from top to bottom, takes a screenshot at each step, and turns the frames into a **complete animated GIF** that downloads to your machine.

**Links:** [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/webgif-%E2%80%94-page-scroll-gif/ndlceelapfimjpeajaamkhfaaebpoheo) · [GitHub repository](https://github.com/NotoriusP/webgif) · [Landing page](https://notoriusp.github.io/webgif/) · [Privacy policy](https://notoriusp.github.io/webgif/edge/privacy-policy.html) · [Direct download: webgif-1.2.0.zip](https://github.com/NotoriusP/webgif/releases/download/v1.2.0/webgif-1.2.0.zip)

## Sample output

<p align="center">
  <img src="docs/screenshots/demo.gif" width="800" alt="Sample GIF created with WebGif from scrolling the toolsw.ir homepage">
</p>

<div align="center">A sample GIF captured with WebGif itself from the toolsw.ir homepage (a lightweight version for GitHub).</div>

| Idle | Capturing | Result |
| --- | --- | --- |
| ![EN idle](docs/screenshots/popup-en.png) | ![EN capturing](docs/screenshots/capturing-en.png) | ![EN result](docs/screenshots/result-en.png) |

| Dark theme | More settings |
| --- | --- |
| ![Dark theme](docs/screenshots/popup-dark.png) | ![More settings](docs/screenshots/advanced.png) |

## Features

- Automatic scrolling from the top of the page to the bottom at even intervals, so nothing in between is skipped
- **High-quality output:** up to 1920 px wide or the "original width" with no downscaling, a dedicated palette per frame (up to 256 colors), and **Floyd–Steinberg dithering** for smooth gradients
- **Slower, smoother motion:** scroll steps from 15% of the window height, playback as slow as 450 ms per frame, and a settle pause of up to 1200 ms after each scroll so images and animations have time to load
- Live preview of captured frames, a progress bar, and a frame counter
- GIF encoding in a separate Web Worker, so the popup doesn't freeze while the file is being built
- Adjustable output width, scroll step, playback speed, color quality, dithering, last-frame pause, settle pause, infinite looping, and auto-download
- Optional scrollbar hiding in the captured frames, and the page is automatically returned to its original scroll position when recording ends
- If the page grows while scrolling (lazy-loaded content), extra frames are added up to the 160-frame cap
- Safe cancel: stopping the recording — or even closing the popup — returns the page to its previous state
- Clear messages for pages that can't be captured (such as `chrome://` pages) and pages with nothing to scroll
- Right-to-left interface with the bundled Vazirmatn font, plus light and dark themes
- **Bilingual Persian/English interface:** the `FA | EN` switch at the top of the popup changes the language instantly — texts, direction (RTL/LTR), numbers, and options — even in the middle of a recording, and the choice is saved. The default follows the browser language (Persian browser → Persian, anything else → English). The extension name and description are localized in `_locales` for both languages.
- No server and no data leaving your machine: everything happens locally in the browser

## Installation

### Method 1: Microsoft Edge Add-ons (recommended)

Open WebGif on [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/webgif-%E2%80%94-page-scroll-gif/ndlceelapfimjpeajaamkhfaaebpoheo) and click **Get** — the extension installs with automatic updates.

### Method 2: Load unpacked (development or personal use)

1. Open `chrome://extensions` in Chrome (or `edge://extensions` in Edge).
2. Turn on **Developer mode**.
3. Click **Load unpacked** and select the project folder (or the extracted zip).
4. Pin the WebGif icon to the toolbar (puzzle icon → Pin).

### Method 3: Packaged file

Download `webgif-1.2.0.zip` from the [releases page](https://github.com/NotoriusP/webgif/releases/tag/v1.2.0), extract it, and load the resulting folder with **Load unpacked** as above.

> WebGif is not published on the Chrome Web Store yet; in Chrome, use method 2 or 3.

## Usage

1. Open the page you want to capture and click the WebGif icon.
2. The extension shows the page height and an estimated frame count.
3. Adjust the settings if needed — for very long pages, for example, increase the scroll step.
4. Click **Create GIF**. The page scrolls itself from top to bottom while you watch the captured frames.
5. When it finishes, the GIF appears in the result view and is saved to your `Downloads` folder (by default).

**Important:** keep the popup open until recording finishes, and don't click the page — a click outside the Chrome popup closes it. If that happens, the page returns to its original position but the recording is lost.

## Settings

| Setting | Values | Default | Notes |
| --- | --- | --- | --- |
| Output width | 480, 640, 720, 960, 1080, 1280, 1600, 1920 px, or "original width" | 1080 px | The final GIF width; height scales proportionally. "Original width" uses the window's real size with no downscaling (for example 2400 px on a HiDPI display). If the window is narrower than the chosen width, no upscaling happens — the real window width is used. |
| Scroll step | 15%, 20%, 25%, 35%, 50%, 65%, 80%, or 100% of the window height | 35% | How far the page moves between frames. Smaller = smoother motion and more overlap, but more frames, longer recording, and a bigger file. |
| Playback speed | 60, 100, 150, 220, 300, or 450 ms | 150 ms | The delay between frames in the GIF (independent of the actual recording speed). Higher = slower, easier-to-follow playback. |
| Color quality | 64, 128, or 256 colors | 256 colors | Maximum colors in each frame's palette. Lower = smaller file, more color banding. |
| Last-frame pause | 0, 0.5, 1, 2, or 3 s | 1 s | How long the GIF rests on the last frame (the bottom of the page) in each loop. |
| Pause after each scroll | 300, 500, 800, or 1200 ms | 500 ms | Waits after each scroll before taking the next screenshot, so lazy images, fonts, and entrance animations can finish. Higher values give better results on heavy sites. |
| Gradient dithering | On/off | On | Floyd–Steinberg dithering spreads quantization error between neighboring pixels so gradients and photos look smooth without color banding. It increases the file size; you can turn it off for flat, text-heavy pages. |
| Infinite loop | On/off | On | Off = the GIF plays once and stops on the last frame. |
| Hide the scrollbar | On/off | On | The browser scrollbar won't appear in the captured frames. |
| Restore scroll position | On/off | On | After recording, the page returns to where it was scrolled before. |
| Auto-download | On/off | On | Saves the finished file automatically; when off, save it with the "Download GIF" button. |

Settings are stored in `chrome.storage.local` and persist between sessions. When updating from version 1.0 to 1.1, previously saved settings are replaced once with the new higher-quality defaults, so the better output applies from the start.

**Interface language:** the `FA | EN` switch at the top of the popup changes the language immediately (even mid-recording and on the result screen, without interrupting anything). The choice is saved in `chrome.storage.local` under `webgifLang`; if nothing is saved, the language comes from the browser UI (`chrome.i18n.getUILanguage()`): Persian → Persian, everything else → English. The extension name, description, and action title are also localized in `_locales/fa` and `_locales/en`.

### For the best quality

- **Width:** 1080 px is a good balance of sharpness and size; for small text or big displays, pick 1600, 1920, or "original width".
- **Smooth motion:** a 15–25% scroll step with 220–300 ms playback gives slow, smooth movement — at the cost of more frames and longer recording.
- **Heavy sites:** if images load slowly, set the pause after each scroll to 800 or 1200 ms.
- **Gradients and photos:** keep dithering on and color quality at 256.
- **Smaller files:** if the GIF gets too large, reduce the width (720 or 960 px), increase the scroll step (50%), lower the playback speed (100 ms), or turn dithering off. 128 or 64 colors also shrink the file.
- The "estimate" above the Create button shows the frame count, approximate recording time, and output dimensions before you start.

Three frames from a 1080×720 output (start, middle, and end of the page) with 256 colors and dithering on:

![Sample output frames](docs/screenshots/frames.png)

## Limitations and technical notes

- **Chrome's capture rate:** according to Chrome's documentation, `chrome.tabs.captureVisibleTab` allows at most 2 captures per second. Each frame therefore takes at least ~0.6 s; with a 1200 ms settle pause, each frame takes ~1.3 s. This is a browser limit, not extension slowness — on quota errors the extension retries a few times on its own.
- **Maximum frames:** 160. A 15% step on a very long page can hit this cap; in that case, increase the scroll step a little or shorten the page. The estimate shows this before you start.
- **Size and time at high quality:** widths of 1600/1920/original, 15–25% steps, and dithering on produce bigger GIFs (a few MB to tens of MB) and longer recordings. That's expected; with very heavy GIFs, the preview/download button may take a moment.
- **Unsupported pages:** internal browser pages such as `chrome://`, the Chrome Web Store, and pages that reject script injection. For local `file://` pages, enable "Allow access to file URLs" for WebGif under `chrome://extensions`.
- **Internal scrolling:** the extension follows standard window scrolling (`window.scrollTo`). Pages whose scrolling happens entirely inside an inner container (some web apps) may be reported as "nothing to scroll".
- **Endless pages:** infinite feeds continue to the 160-frame cap and then stop.
- **Dynamic content:** sticky/fixed elements appear in the frames at their real positions, just like a real screen recording. Lazy content gets more time to load with a longer pause, and if the page height grows during recording, extra frames are captured up to the cap.
- **Output width:** if the browser window is narrower than the chosen output width, the GIF is not upscaled — it's saved at the window's real width. "Original width" is exactly the size of Chrome's raw captures, with no downscaling (for example 2400 px on HiDPI displays).
- **Color accuracy:** GIF allows at most 256 colors per frame. WebGif builds a dedicated palette per frame and applies Floyd–Steinberg dithering to keep gradients and photos smooth while text edges stay clean. If you want video output without a color limit, that's a separate feature (the output is GIF-only for now).

## Permissions

| Permission | Why it's needed |
| --- | --- |
| `activeTab` | Temporary access to just the tab the user clicked the extension on; used to inject the scrolling script and capture the active tab. |
| `scripting` | Injects `content.js` into the active tab. |
| `storage` | Stores the user's settings. |
| `downloads` | Saves the GIF file to the Downloads folder. |

No permanent access to all sites (`<all_urls>`) is ever requested.

## Project structure

```
manifest.json               Manifest V3 manifest (name/description from _locales)
_locales/fa/messages.json   Persian name, description, and action title
_locales/en/messages.json   English name, description, and action title
popup.html / popup.css / popup.js   The popup UI and recording logic
content.js                  Page scrolling, scrollbar hiding, and state restoration
encoder.worker.js           Web Worker that receives frames and builds the GIF
lib/i18n.js                 Bilingual strings, direction, number formatting (pure, testable)
lib/plan.js                 Frame planning, settings, size/time estimates, helpers (pure, testable)
lib/gif-stream.js           Streaming GIF encoder on top of gifenc
lib/dither.js               Palette mapping with Floyd–Steinberg dithering for smooth gradients
vendor/gifenc.esm.js        The gifenc library (MIT)
fonts/                      Vazirmatn font (OFL) for the Persian UI
icons/                      Extension icons
docs/screenshots/           UI screenshots and the sample output GIF (demo.gif)
docs/edge/                  Store logo, 1280×800 screenshots, and Edge Add-ons listing texts
test/                       Unit tests and GIF output validation with Pillow
tools/make_icons.py         Regenerates the icons
tools/make_store_shots.py   Builds the 1280×800 store screenshots from popup views
```

## Development and testing

Test prerequisites: Node.js 20 or newer, and Python with the Pillow library for validating GIF output.

```powershell
npm test
```

The 27 tests cover:

- Scroll planning for every step from 15% to 100% (even spacing, reaching the bottom, the 160-frame cap, page growth)
- Settings normalization (including original width, pauses, dithering, and high-quality options) and safe filename building
- Output dimension estimates (DPR, downscaling, narrow windows, original width) and time estimates with different pauses
- GIF encoding: infinite looping, play-once, last-frame hold, single frame, and invalid-input errors
- Floyd–Steinberg dithering: lower local gradient error, error diffusion to neighbors, invalid input, and Pillow-readable output
- GIF output validation with Pillow (valid GIF, frame count, dimensions, timing)
- Bilingual behavior: every Persian/English message present with matching placeholders, parameter interpolation, language detection/storage, Persian and English number formatting, `data-i18n` keys in `popup.html` matching the dictionary, `T(...)` keys in `popup.js`, and `manifest.json` staying in sync with `_locales`

Icons can be regenerated with `npm run icons` (or `python tools/make_icons.py`). The 1280×800 store screenshots are rebuilt from the `docs/screenshots` views with `python tools/make_store_shots.py`.

The final output was also tested end-to-end in real Chrome 159: a 15-frame recording at a 25% step with 1080×720 dithered output, an "original width" recording at 1200×800 with no downscaling, a real file download, cancelling mid-recording, closing the popup mid-recording, and a page with nothing to scroll — plus switching FA↔EN while idle, mid-recording, on the result screen, and after reopening the popup (the choice persists). All passed, with no console errors.

## License

WebGif is released under the MIT license; see the [LICENSE](LICENSE) file for the full text. The gifenc library (MIT) and the Vazirmatn font (OFL 1.1) keep their own licenses, listed under Credits.

## Credits

- [gifenc](https://github.com/mattdesl/gifenc) by Matt DesLauriers — MIT license (`vendor/gifenc.LICENSE.md`)
- [Vazirmatn](https://github.com/rastikerdar/vazirmatn) font — SIL Open Font License 1.1 (`fonts/Vazirmatn.LICENSE.txt`)
