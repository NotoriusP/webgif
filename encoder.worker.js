/* WebGif encoding worker: receives RGBA frames and streams them into a GIF. */
import { GifStreamEncoder } from './lib/gif-stream.js';

let encoder = null;

self.onmessage = (event) => {
  const msg = event.data || {};
  try {
    if (msg.type === 'start') {
      encoder = new GifStreamEncoder(msg.options || {});
      self.postMessage({ type: 'ready' });
      return;
    }

    if (!encoder) throw new Error('Encoder has not been started');

    if (msg.type === 'frame') {
      const rgba = new Uint8Array(msg.rgba);
      const encoded = encoder.addFrame(rgba, msg.width, msg.height);
      self.postMessage({ type: 'frame-encoded', encoded, index: msg.index });
      return;
    }

    if (msg.type === 'finish') {
      const bytes = encoder.finish();
      const info = {
        type: 'done',
        bytes: bytes.buffer,
        frameCount: encoder.encodedFrames,
        width: encoder.width,
        height: encoder.height,
      };
      encoder = null;
      self.postMessage(info, [info.bytes]);
      return;
    }

    if (msg.type === 'cancel') {
      encoder = null;
      self.close();
      return;
    }

    throw new Error('Unknown worker command: ' + msg.type);
  } catch (err) {
    self.postMessage({ type: 'error', error: err && err.message ? err.message : String(err) });
  }
};
