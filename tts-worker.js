// Runs the Kokoro voice model off the main thread so the page never freezes.
// Uses the GPU (WebGPU) when the browser has it, which is much faster; otherwise the CPU (WASM).
import { KokoroTTS } from './lib/kokoro.web.js';

const MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
let loading = null, device = 'wasm';

async function hasGPU() {
  try { return !!(self.navigator?.gpu && await self.navigator.gpu.requestAdapter()); } catch { return false; }
}
const progress = p => self.postMessage({ type: 'progress', p: { status: p.status, file: p.file, progress: p.progress, loaded: p.loaded, total: p.total } });

function load() {
  loading ||= (async () => {
    if (await hasGPU()) {
      try {
        self.postMessage({ type: 'log', msg: 'GPU found, loading the GPU voice' });
        const tts = await KokoroTTS.from_pretrained(MODEL, { dtype: 'fp32', device: 'webgpu', progress_callback: progress });
        device = 'webgpu';
        return tts;
      } catch (e) { self.postMessage({ type: 'log', msg: 'GPU voice failed (' + (e?.message || e) + '), trying CPU' }); }
    } else self.postMessage({ type: 'log', msg: 'no GPU access, using CPU voice' });
    device = 'wasm';
    return KokoroTTS.from_pretrained(MODEL, { dtype: 'q8', device: 'wasm', progress_callback: progress });
  })().then(tts => { self.postMessage({ type: 'ready', device }); return tts; })
    .catch(err => { loading = null; throw err; });
  return loading;
}

self.onmessage = async e => {
  const { id, type, text, voice, speed } = e.data;
  try {
    const tts = await load();
    if (type === 'gen') {
      const t0 = performance.now();
      const a = await tts.generate(text, { voice, speed });
      const data = a.audio instanceof Float32Array ? a.audio : new Float32Array(a.audio);
      self.postMessage({ type: 'audio', id, data, sr: a.sampling_rate, ms: Math.round(performance.now() - t0), device }, [data.buffer]);
    }
  } catch (err) {
    self.postMessage({ type: 'error', id, msg: String(err?.message || err) });
  }
};
