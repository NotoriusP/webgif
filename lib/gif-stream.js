/* Streaming GIF encoder built on gifenc (MIT). Works in workers and Node. */
import { GIFEncoder, quantize, applyPalette } from '../vendor/gifenc.esm.js';
import { applyFloydSteinberg } from './dither.js';

export const COLOR_FORMAT = 'rgb565';

export class GifStreamEncoder {
  /**
   * @param {object} opts
   * @param {number} [opts.colors=256]  max palette size (2..256)
   * @param {number} [opts.frameDelay=100]  playback delay per frame in ms
   * @param {number} [opts.holdMs=1000]  extra time the final frame stays visible
   * @param {boolean} [opts.loop=true]  loop forever (false = play once)
   * @param {boolean} [opts.dither=true]  Floyd–Steinberg dithering for smoother gradients
   */
  constructor({ colors = 256, frameDelay = 100, holdMs = 1000, loop = true, dither = true } = {}) {
    this.colors = Math.max(2, Math.min(256, Math.round(Number(colors) || 256)));
    this.frameDelay = Math.max(20, Math.round(Number(frameDelay) || 100));
    this.holdMs = Math.max(0, Math.round(Number(holdMs) || 0));
    this.loop = loop !== false;
    this.dither = dither !== false;

    this.gif = GIFEncoder({ initialCapacity: 1 << 18 });
    this.pending = null;
    this.encodedFrames = 0;
    this.width = 0;
    this.height = 0;
    this.finished = false;
  }

  /**
   * Add an RGBA frame. The previous frame is encoded immediately; the newest frame is
   * held back until the next frame (or finish()) so the final frame can get a longer delay.
   * @param {Uint8Array} rgba packed RGBA bytes (width * height * 4)
   * @returns {number} number of frames already written to the GIF stream
   */
  addFrame(rgba, width, height) {
    if (this.finished) throw new Error('Encoder already finished');
    const w = Math.floor(width);
    const h = Math.floor(height);
    if (!(w > 0 && h > 0)) throw new Error('Invalid frame size');
    if (!rgba || rgba.length < w * h * 4) throw new Error('Frame pixel buffer is too small');

    if (this.width === 0) {
      this.width = w;
      this.height = h;
    } else if (w !== this.width || h !== this.height) {
      throw new Error('All frames must have the same size');
    }

    if (this.pending) this._encode(this.pending, this.frameDelay);
    this.pending = { rgba, width: w, height: h };
    return this.encodedFrames;
  }

  _encode(frame, delay) {
    const palette = quantize(frame.rgba, this.colors, { format: COLOR_FORMAT });
    const index = this.dither
      ? applyFloydSteinberg(frame.rgba, palette, frame.width, frame.height)
      : applyPalette(frame.rgba, palette, COLOR_FORMAT);
    const colorDepth = Math.max(2, Math.ceil(Math.log2(Math.max(2, palette.length))));

    const opts = { palette, delay, colorDepth };
    if (this.encodedFrames === 0) {
      // gifenc: -1 = play once (no Netscape loop extension), 0 = loop forever.
      opts.repeat = this.loop ? 0 : -1;
    }
    this.gif.writeFrame(index, frame.width, frame.height, opts);
    this.encodedFrames += 1;
  }

  /** Encode the held-back final frame (with the hold delay) and close the stream. */
  finish() {
    if (this.finished) throw new Error('Encoder already finished');
    if (this.encodedFrames === 0 && !this.pending) throw new Error('No frames were added');
    if (this.pending) {
      this._encode(this.pending, this.frameDelay + this.holdMs);
      this.pending = null;
    }
    this.gif.finish();
    this.finished = true;
    return this.gif.bytes();
  }
}
