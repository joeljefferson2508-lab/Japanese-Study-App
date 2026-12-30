// On-device speech checker: OpenAI's Whisper model running in this browser with Transformers.js.
// In the Windows app both the library and the model are built in (tools/desktop_bundle.js). Elsewhere the library
// comes from jsDelivr and the model from Hugging Face, once; sw.js and Transformers.js keep both on the device,
// so it works offline afterwards. js/whisper.js talks to this worker.
//
// Besides writing down what it heard, it checks the sentence you were asked to say: it asks the model how
// likely that exact sentence is for your recording, next to its own best guess. A plain transcription of a
// learner often lands on a different word that sounds alike, or other kanji; this check doesn't, so a sentence
// said clearly passes even when the transcription looks off, while a wrong particle or word still shows.
const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';
let pipeline, Tensor;
// bundle: address of the desktop app's built-in files, or empty
async function library(bundle) {
  if (pipeline) return;
  const T = await import(bundle ? bundle + 'lib/transformers.min.js' : LIB), env = T.env;
  env.allowLocalModels = false;
  if (bundle) {
    // the library only looks for files at web addresses, so give it one and swap in the real place when it fetches
    const HOST = 'https://bundle.invalid/';
    env.remoteHost = HOST; env.remotePathTemplate = 'models/{model}/';
    env.fetch = (url, opt) => fetch(String(url).replace(HOST, bundle), opt);
    env.useBrowserCache = false; env.useWasmCache = false; // already on this computer: don't store it twice
    env.backends.onnx.wasm.wasmPaths = { mjs: bundle + 'lib/ort-wasm-simd-threaded.asyncify.mjs', wasm: bundle + 'lib/ort-wasm-simd-threaded.asyncify.wasm' };
  }
  Tensor = T.Tensor; pipeline = T.pipeline;
}

let asr = null, loading = null, loadedModel = '';
async function setup() {
  let adapter = null;
  try { adapter = navigator.gpu ? await navigator.gpu.requestAdapter() : null; } catch (e) {}
  if (!adapter) return { device: 'wasm', dtype: 'q8' };
  return { device: 'webgpu', dtype: { encoder_model: adapter.features.has('shader-f16') ? 'fp16' : 'fp32', decoder_model_merged: 'q8' } };
}
function load(model, bundle, progress) {
  if (asr && loadedModel === model) return Promise.resolve(asr);
  if (loading && loadedModel === model) return loading;
  loadedModel = model;
  loading = (async () => {
    await library(bundle);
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

// ---- sentence check ----
const PROMPT = '<|startoftranscript|><|ja|><|transcribe|><|notimestamps|>';
// Log-probability of each token of ids (and the end), given the recording's encoding
async function tokenScores(t, enc, prompt, ids) {
  const seq = prompt.concat(ids, [t.tokenizer.eos_token_id]);
  const input = new Tensor('int64', BigInt64Array.from(seq.slice(0, -1).map(BigInt)), [1, seq.length - 1]);
  const out = await t.model({ encoder_outputs: enc, decoder_input_ids: input });
  const V = out.logits.dims[2], data = out.logits.data, lp = [];
  for (let p = prompt.length - 1; p < seq.length - 1; p++) {
    const o = p * V; let max = -Infinity, sum = 0;
    for (let v = 0; v < V; v++) if (data[o + v] > max) max = data[o + v];
    for (let v = 0; v < V; v++) sum += Math.exp(data[o + v] - max);
    lp.push(data[o + seq[p + 1]] - max - Math.log(sum));
  }
  return lp;
}
const total = a => a.reduce((x, y) => x + y, 0);
// the same one to four characters five or more times in a row: not something anyone said
const LOOP = /(.{1,4}?)\1{4,}/u;
const unloop = s => s.replace(new RegExp(LOOP.source, 'gu'), '$1$1');
async function transcribeAndCheck(t, audio, targets) {
  const { input_features } = await t.processor(audio);
  const { encoder_outputs: enc } = await t.model._prepare_encoder_decoder_kwargs_for_generation({
    inputs_tensor: input_features, model_inputs: { input_features }, model_input_name: 'input_features', generation_config: { guidance_scale: null }
  });
  const prompt = t.tokenizer.encode(PROMPT, { add_special_tokens: false });
  const eot = t.tokenizer.eos_token_id;
  const write = async extra => {
    // nobody says more than about ten tokens a second
    const gen = await t.model.generate({ inputs: input_features, encoder_outputs: enc, decoder_input_ids: [prompt], max_new_tokens: Math.min(120, 12 + Math.ceil(audio.length / 1600)), ...extra });
    const out = [];
    for (const i of gen.tolist()[0].map(Number).slice(prompt.length)) { if (i === eot) break; if (i < eot) out.push(i); }
    return { ids: out, text: t.tokenizer.decode(out, { skip_special_tokens: true }).trim() };
  };
  let { ids, text } = await write();
  // a drawn-out sound (ううん) can send the model round in circles (うううう…): write it down again without repeats
  const looped = LOOP.test(text), first = text;
  if (looped) ({ ids, text } = await write({ no_repeat_ngram_size: 2 }));
  const res = { text: unloop(text) };
  if (!targets || !targets.length || !ids.length) return res;
  const free = await tokenScores(t, enc, prompt, ids);
  // after a loop the second try can be nonsense the model itself finds unlikely; next to that any sentence would
  // look right, so hold it to what a normal recording scores (-2 to -10)
  if (looped && total(free) < -30) res.text = unloop(first);
  res.free = looped ? Math.max(total(free), -10) : total(free);
  // the way of writing the sentence that best fits the recording (kanji, kana, with or without commas…)
  // each one costs a pass of the model, so try the first (as written) and the five that look most like what was heard
  const sim = s => { // shared letters in order, 0 to 1
    const h = res.text; let prev = new Array(h.length + 1).fill(0);
    for (const ch of s) { const cur = [0]; for (let j = 1; j <= h.length; j++) cur[j] = ch === h[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]); prev = cur; }
    return 2 * prev[h.length] / ((s.length + h.length) || 1);
  };
  const tries = [targets[0]].concat(targets.slice(1).map(s => [s, sim(s)]).sort((x, y) => y[1] - x[1]).slice(0, 5).map(x => x[0]));
  let best = null;
  for (const s of tries) {
    const tid = t.tokenizer.encode(s, { add_special_tokens: false });
    if (!tid.length) continue;
    const lp = await tokenScores(t, enc, prompt, tid);
    if (!best || total(lp) > best.sum) best = { s, tid, lp, sum: total(lp) };
  }
  if (!best) return res;
  // where each token sits in the sentence, to point at the part that sounded off
  const at = [0];
  for (let i = 1; i <= best.tid.length; i++) at.push(t.tokenizer.decode(best.tid.slice(0, i), { skip_special_tokens: true }).replace(/\uFFFD+$/, '').length);
  res.check = { s: best.s, gap: Math.max(0, res.free - best.sum), n: best.tid.length, tokens: best.lp.slice(0, -1).map((v, i) => [at[i], Math.max(at[i + 1], at[i] + 1), v]) };
  return res;
}

self.onmessage = async ({ data }) => {
  const { id, type, model, bundle } = data;
  try {
    if (type === 'load') {
      let last = 0;
      await load(model, bundle, p => { if (p.status === 'progress_total' && Date.now() - last > 200) { last = Date.now(); self.postMessage({ id, type: 'progress', loaded: p.loaded, total: p.total }); } });
      self.postMessage({ id, type: 'ready' });
    } else if (type === 'run') {
      const t = await load(model, bundle);
      let r;
      try { r = await transcribeAndCheck(t, data.audio, data.targets); }
      catch (e) {
        // if the sentence check can't run here, still write down what was heard
        const out = await t(data.audio, { language: 'japanese', task: 'transcribe' });
        r = { text: unloop(String((out && out.text) || '').trim()) };
      }
      self.postMessage({ id, type: 'result', ...r });
    }
  } catch (e) { self.postMessage({ id, type: 'error', message: String((e && e.message) || e) }); }
};
