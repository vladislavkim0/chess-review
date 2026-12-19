// Runs the Kokoro voice model off the main thread so the page never freezes.
import { KokoroTTS } from './lib/kokoro.web.js';

let loading = null;
function load() {
  loading ||= KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
    dtype: 'q8',
    device: 'wasm',
    progress_callback: p => self.postMessage({ type: 'progress', p: { status: p.status, file: p.file, progress: p.progress, loaded: p.loaded, total: p.total } })
  }).then(tts => { self.postMessage({ type: 'ready' }); return tts; })
    .catch(err => { loading = null; throw err; });
  return loading;
}

self.onmessage = async e => {
  const { id, type, text, voice, speed } = e.data;
  try {
    const tts = await load();
    if (type === 'gen') {
      const a = await tts.generate(text, { voice, speed });
      const data = a.audio instanceof Float32Array ? a.audio : new Float32Array(a.audio);
      self.postMessage({ type: 'audio', id, data, sr: a.sampling_rate }, [data.buffer]);
    }
  } catch (err) {
    self.postMessage({ type: 'error', id, msg: String(err?.message || err) });
  }
};
