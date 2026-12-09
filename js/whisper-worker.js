// On-device speech checker: OpenAI's Whisper model running in this browser with Transformers.js.
// The library comes from jsDelivr and the model from Hugging Face, once; sw.js and Transformers.js keep both
// on the device, so it works offline afterwards. js/whisper.js talks to this worker.
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';
env.allowLocalModels = false;

let asr = null, loading = null, loadedModel = '';
async function setup() {
  let adapter = null;
  try { adapter = navigator.gpu ? await navigator.gpu.requestAdapter() : null; } catch (e) {}
  if (!adapter) return { device: 'wasm', dtype: 'q8' };
  return { device: 'webgpu', dtype: { encoder_model: adapter.features.has('shader-f16') ? 'fp16' : 'fp32', decoder_model_merged: 'q8' } };
}
function load(model, progress) {
  if (asr && loadedModel === model) return Promise.resolve(asr);
  if (loading && loadedModel === model) return loading;
  loadedModel = model;
  loading = (async () => {
    const s = await setup();
    try { asr = await pipeline('automatic-speech-recognition', model, { ...s, progress_callback: progress }); }
    catch (e) {
      if (s.device !== 'webgpu') throw e;
      // the graphics card couldn't run it: use the processor instead
      asr = await pipeline('automatic-speech-recognition', model, { device: 'wasm', dtype: 'q8', progress_callback: progress });
    }
    return asr;
  })();
  loading.catch(() => { loading = null; asr = null; });
  return loading;
}
self.onmessage = async ({ data }) => {
  const { id, type, model } = data;
  try {
    if (type === 'load') {
      let last = 0;
      await load(model, p => { if (p.status === 'progress_total' && Date.now() - last > 200) { last = Date.now(); self.postMessage({ id, type: 'progress', loaded: p.loaded, total: p.total }); } });
      self.postMessage({ id, type: 'ready' });
    } else if (type === 'run') {
      const t = await load(model);
      const out = await t(data.audio, { language: 'japanese', task: 'transcribe' });
      self.postMessage({ id, type: 'result', text: String((out && out.text) || '').trim() });
    }
  } catch (e) { self.postMessage({ id, type: 'error', message: String((e && e.message) || e) }); }
};
