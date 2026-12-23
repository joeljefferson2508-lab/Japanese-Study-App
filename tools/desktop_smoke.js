#!/usr/bin/env node
// Checks a built Windows app with no internet: opens it, then plays a recording, loads a font and stroke order,
// and has the speech checker write down a recording, all from the files built into it.
//   node tools/desktop_smoke.js <path to Michi.exe> [more arguments for it]
const { spawn } = require('child_process');
const [exe, ...more] = process.argv.slice(2), PORT = 9333, sleep = ms => new Promise(r => setTimeout(r, ms));
const CHECK = `(async () => {
  const f = await Offline.builtIn(), h = Object.keys(f)[0], url = await Offline.audioUrl(h);
  await new Promise((res, rej) => { const a = new Audio(url); a.oncanplaythrough = res; a.onerror = () => rej(new Error('recording')); a.load(); });
  const strokes = (await Draw.load('日')).length, fonts = (await document.fonts.load('16px "Zen Kaku Gothic New"', '日')).length;
  const pcm = (await new OfflineAudioContext(1, 16000, 16000).decodeAudioData(await (await fetch(url)).arrayBuffer())).getChannelData(0).slice();
  const heard = await new Promise((res, rej) => {
    const w = new Worker('js/whisper-worker.js', { type: 'module' });
    w.onerror = e => rej(new Error('speech checker: ' + e.message));
    w.onmessage = e => { if (e.data.type === 'result') res(e.data.text); if (e.data.type === 'error') rej(new Error('speech checker: ' + e.data.message)); };
    w.postMessage({ id: 1, type: 'run', model: Whisper.model(), bundle: jhubDesktop.bundle, audio: pcm });
  });
  return { page: location.href, version: jhubDesktop.version, recordings: Object.keys(f).length, url, strokes, fonts, heard, ready: Whisper.installed() };
})()`;
(async () => {
  const app = spawn(exe, ['--remote-debugging-port=' + PORT, '--proxy-server=127.0.0.1:9', ...more], { stdio: 'ignore' });
  const late = setTimeout(() => { console.error('timed out'); app.kill(); process.exit(1); }, 180000);
  try {
    let page;
    for (let i = 0; i < 90 && !page; i++) { await sleep(1000); page = (await fetch(`http://127.0.0.1:${PORT}/json`).then(r => r.json()).catch(() => [])).find(p => p.type === 'page' && p.url.startsWith('https://')); }
    if (!page) throw new Error('the app didn\'t open its page');
    await sleep(5000);
    const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    const r = await new Promise(res => { ws.onmessage = m => res(JSON.parse(m.data)); ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: CHECK, awaitPromise: true, returnByValue: true } })); });
    if (r.error || r.result.exceptionDetails) throw new Error(JSON.stringify(r.error || r.result.exceptionDetails.exception));
    const v = r.result.result.value; console.log(v);
    if (!(v.recordings > 1000 && v.strokes && v.fonts && v.ready && /[ぁ-ん一-龯]/.test(v.heard))) throw new Error('something is missing');
    console.log('OK');
    clearTimeout(late); app.kill(); process.exit(0);
  } catch (e) { console.error(e); app.kill(); process.exit(1); }
})();
