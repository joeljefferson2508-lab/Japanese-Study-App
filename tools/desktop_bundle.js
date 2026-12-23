#!/usr/bin/env node
// Builds desktop/bundle.asar: everything the Windows app would otherwise download after installing.
//   web/      the whole app (pages, lessons, stroke order, pitch accents) and every recorded sentence
//   models/   the speech checker's Whisper model        lib/   the library that runs it
//   fonts/    every font in Settings, as <name>.css plus its files
// desktop/main.js serves it to the app as michi://bundle/... Run by .github/workflows/desktop.yml before
// electron-builder; by hand: cd desktop && npm ci && node ../tools/desktop_bundle.js
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'desktop', 'bundle'), ASAR = OUT + '.asar';
const asar = import(require('url').pathToFileURL(require.resolve('@electron/asar', { paths: [path.join(ROOT, 'desktop')] })).href);

// The model is pinned to one version, so a build always contains files that were tested together.
const MODEL = 'onnx-community/whisper-base', MODEL_REV = '27a07b4b52b3a4c5886134bb4320e93e1a4bbc7c';
// encoder: fp16 or fp32 for graphics cards, quantized for the processor (js/whisper-worker.js chooses)
const MODEL_FILES = ['config.json', 'generation_config.json', 'preprocessor_config.json', 'tokenizer.json', 'tokenizer_config.json',
  'onnx/encoder_model_fp16.onnx', 'onnx/encoder_model.onnx', 'onnx/encoder_model_quantized.onnx', 'onnx/decoder_model_merged_quantized.onnx'];
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'; // Google Fonts sends woff2 to Chrome

async function get(url, opt) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, opt);
      if (!r.ok) throw Object.assign(new Error(r.status + ' ' + url), { fatal: r.status === 404 });
      return Buffer.from(await r.arrayBuffer());
    } catch (e) { if (e.fatal || i >= 4) throw e; await new Promise(res => setTimeout(res, 1500 * 2 ** i)); }
  }
}
async function pool(list, n, fn) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < list.length) await fn(list[i++]); })); }
function put(file, buf) { const f = path.join(OUT, file); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, buf); }

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.rmSync(ASAR, { force: true });

  // the app itself, as committed (never untracked files that happen to be in the folder)
  const files = execFileSync('git', ['ls-files', '-z', '--', 'index.html', 'manifest.webmanifest', 'sw.js', 'css', 'js', 'data', 'icons', 'audio'], { cwd: ROOT, maxBuffer: 1 << 28 }).toString().split('\0').filter(f => f && f !== 'data/strokes.json'); // that one repeats data/strokes/ for phones
  for (const f of files) put('web/' + f, fs.readFileSync(path.join(ROOT, f)));
  const rec = Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'audio/index.json'), 'utf8')).files);
  const gone = rec.filter(h => !fs.existsSync(path.join(OUT, 'web/audio', h + '.mp3')));
  if (gone.length) throw new Error(gone.length + ' recordings in audio/index.json have no file, e.g. ' + gone[0]);
  console.log('app files', files.length, 'recordings', rec.length);

  // speech checker
  for (const f of MODEL_FILES) put(`models/${MODEL}/${f}`, await get(`https://huggingface.co/${MODEL}/resolve/${MODEL_REV}/${f}`));
  const lib = fs.readFileSync(path.join(ROOT, 'js/whisper-worker.js'), 'utf8').match(/https:\/\/cdn\.jsdelivr\.net\/npm\/@huggingface\/transformers@[\d.]+\/dist\/transformers\.min\.js/)[0];
  const js = await get(lib); put('lib/transformers.min.js', js);
  const pkg = JSON.parse(await get(lib.replace(/dist\/.*/, 'package.json')));
  const ort = pkg.dependencies['onnxruntime-web'];
  for (const f of ['ort-wasm-simd-threaded.asyncify.mjs', 'ort-wasm-simd-threaded.asyncify.wasm']) put('lib/' + f, await get(`https://cdn.jsdelivr.net/npm/onnxruntime-web@${ort}/dist/${f}`));
  console.log('speech checker', lib.match(/@[\d.]+/)[0], 'onnxruntime-web', ort);

  // fonts: the specs in js/prefs.js; the file name rule matches loadFont() there
  const specs = [...new Set([...fs.readFileSync(path.join(ROOT, 'js/prefs.js'), 'utf8').matchAll(/'([A-Z][\w+]*:wght@[^']+)'/g)].map(m => m[1]))];
  if (specs.length < 5) throw new Error('fonts not found in js/prefs.js');
  const urls = new Map();
  for (const s of specs) {
    const css = (await get('https://fonts.googleapis.com/css2?family=' + s + '&display=swap', { headers: { 'User-Agent': UA } })).toString();
    put('fonts/' + s.replace(/[^A-Za-z0-9]+/g, '-') + '.css', css.replace(/https:\/\/fonts\.gstatic\.com\/([^)]+)/g, (u, p) => { const n = p.replace(/[^\w.\-]+/g, '_'); urls.set(u, n); return 'files/' + n; }));
  }
  await pool([...urls], 12, async ([u, n]) => put('fonts/files/' + n, await get(u)));
  console.log('fonts', specs.length, 'files', urls.size);

  await (await asar).createPackage(OUT, ASAR);
  fs.rmSync(OUT, { recursive: true, force: true });
  console.log('desktop/bundle.asar', (fs.statSync(ASAR).size / 1048576).toFixed(0) + ' MB');
})().catch(e => { console.error(e); process.exit(1); });
