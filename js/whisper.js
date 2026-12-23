// Built-in speech checker (Whisper, on this device): records from the microphone until you stop talking,
// then turns it into Japanese text in js/whisper-worker.js. Free, private and offline once set up.
// The Windows app has it built in, a home-screen app saves it by itself (js/offline.js), and in a browser tab
// it's turned on in Settings › Speech checker.
(function () {
  var MODELS = { base: 'onnx-community/whisper-base', small: 'onnx-community/whisper-small' };
  var worker = null, seq = 0, waiting = {};
  var bundle = (window.jhubDesktop && window.jhubDesktop.bundle) || '';
  // A phone short of memory can close the whole app while the model loads or runs. 'whisper.busy' counts tries that
  // never finished; after two in a row the checker stays off until it's turned on again in Settings.
  var tries = function () { return +localStorage.getItem('whisper.busy') || 0; };
  var began = function () { localStorage.setItem('whisper.busy', tries() + 1); }, ended = function () { localStorage.removeItem('whisper.busy'); };
  function call(msg, onProgress) {
    msg.bundle = Whisper.builtIn() ? bundle : '';
    if (!worker) {
      worker = new Worker('js/whisper-worker.js', { type: 'module' });
      worker.onmessage = function (e) {
        var d = e.data, w = waiting[d.id]; if (!w) return;
        if (d.type === 'progress') { if (w.p) w.p(d.loaded, d.total); return; }
        delete waiting[d.id];
        if (d.type === 'error') w.rej(new Error(d.message)); else w.res(d);
      };
      worker.onerror = function (e) { Object.keys(waiting).forEach(function (k) { waiting[k].rej(new Error(e.message || 'worker')); delete waiting[k]; }); worker = null; };
    }
    return new Promise(function (res, rej) { var id = ++seq; waiting[id] = { res: res, rej: rej, p: onProgress }; msg.id = id; worker.postMessage(msg, msg.audio ? [msg.audio.buffer] : []); });
  }
  var Whisper = {
    MODELS: MODELS,
    failed: false,
    supported: function () { return typeof Worker !== 'undefined' && 'caches' in window && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && !!(window.AudioContext || window.webkitAudioContext); },
    size: function () { return localStorage.getItem('whisper.size') || 'base'; },
    model: function () { return MODELS[Whisper.size()] || MODELS.base; },
    builtIn: function () { return !!bundle && Whisper.size() === 'base'; },
    off: function () { return localStorage.getItem('whisper.off') === '1'; },
    installed: function () { return !Whisper.failed && !Whisper.off() && tries() < 2 && (Whisper.builtIn() || localStorage.getItem('whisper.ok') === Whisper.model()); },
    installing: null,
    // Download the model (once) and check it loads. onProgress(loadedBytes, totalBytes)
    install: function (onProgress) {
      if (Whisper.installing) return Whisper.installing;
      var m = Whisper.model(), loading = false;
      // the download can stop at any time without harm; only loading the finished model counts as a try
      Whisper.installing = call({ type: 'load', model: m }, function (l, n) { if (n && l >= n && !loading) { loading = true; began(); } if (onProgress) onProgress(l, n); })
        .then(function () { ended(); localStorage.setItem('whisper.ok', m); Whisper.failed = false; }, function (e) { if (loading) ended(); throw e; })
        .finally(function () { Whisper.installing = null; });
      return Whisper.installing;
    },
    setSize: function (s) { localStorage.setItem('whisper.size', s); if (worker) { worker.terminate(); worker = null; } },
    // Turn the checker on or off in Settings. Turning it on gives it a fresh start after a failure.
    setOff: function (off) { if (off) localStorage.setItem('whisper.off', '1'); else { localStorage.removeItem('whisper.off'); ended(); Whisper.failed = false; } },
    remove: function () { localStorage.removeItem('whisper.ok'); if (worker) { worker.terminate(); worker = null; } return caches.delete('transformers-cache'); },
    rec: null,
    // Same promise shape as the browser's checker in app.js: resolves to a list of what was heard,
    // rejects with Error('no-speech' | 'not-allowed' | 'audio-capture' | 'local: …').
    // targets (optional): ways of writing the sentence that was asked for; the list then also carries
    // .check, how well the recording fits it (see js/whisper-worker.js)
    listen: function (targets) {
      return new Promise(function (res, rej) {
        call({ type: 'load', model: Whisper.model() }).catch(function () {}); // warm up while you speak
        navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } }).then(function (stream) {
          var AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), src = ac.createMediaStreamSource(stream);
          var proc = ac.createScriptProcessor(4096, 1, 1), chunks = [], t0 = Date.now(), floor = null, voiced = false, lastVoice = 0, done = false, first = -1, last = -1;
          var finish = function (why) {
            if (done) return; done = true; Whisper.rec = null;
            try { proc.disconnect(); src.disconnect(); } catch (e) {}
            stream.getTracks().forEach(function (t) { t.stop(); });
            var rate = ac.sampleRate; ac.close();
            if (!voiced) return rej(new Error(why === 'stop' ? 'aborted' : 'no-speech'));
            // keep from just before you started talking to just after you stopped: long silences make Whisper
            // invent words
            var pad = Math.ceil(0.4 * rate / 4096), keep = chunks.slice(Math.max(0, first - pad), last + pad + 1);
            var n = keep.reduce(function (a, c) { return a + c.length; }, 0), all = new Float32Array(n), o = 0;
            keep.forEach(function (c) { all.set(c, o); o += c.length; });
            Whisper.resample(all, rate).then(function (pcm) { began(); return call({ type: 'run', model: Whisper.model(), audio: pcm, targets: targets || null }).finally(ended); })
              .then(function (d) { if (!d.text) return rej(new Error('no-speech')); var alts = [d.text]; if (d.check) alts.check = d.check; res(alts); })
              .catch(function (e) { rej(new Error('local: ' + e.message)); });
          };
          proc.onaudioprocess = function (e) {
            var x = e.inputBuffer.getChannelData(0), s = 0; for (var i = 0; i < x.length; i++) s += x[i] * x[i];
            var rms = Math.sqrt(s / x.length), now = Date.now();
            chunks.push(new Float32Array(x));
            if (floor == null || now - t0 < 300) floor = floor == null ? rms : Math.min(floor, rms);
            if (rms > Math.max(0.012, floor * 3)) { voiced = true; lastVoice = now; if (first < 0) first = chunks.length - 1; last = chunks.length - 1; }
            if (!voiced && now - t0 > 7000) finish('quiet');
            else if (voiced && now - lastVoice > (targets ? 2000 : 1300)) finish('pause');
            else if (now - t0 > 15000) finish('long');
          };
          src.connect(proc); proc.connect(ac.destination);
          Whisper.rec = { stop: function () { finish('stop'); } };
        }, function (e) { rej(new Error(e && e.name === 'NotFoundError' ? 'audio-capture' : 'not-allowed')); });
      });
    },
    stop: function () { if (Whisper.rec) Whisper.rec.stop(); },
    resample: function (data, rate) {
      if (rate === 16000) return Promise.resolve(data);
      var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, len = Math.ceil(data.length * 16000 / rate), oc = new OAC(1, len, 16000);
      var b = oc.createBuffer(1, data.length, rate); b.copyToChannel(data, 0);
      var s = oc.createBufferSource(); s.buffer = b; s.connect(oc.destination); s.start();
      return oc.startRendering().then(function (r) { return r.getChannelData(0); });
    },
    // Download and check it without being asked (js/offline.js), unless it was turned off or this device can't run it
    auto: function (onProgress) {
      if (!Whisper.supported() || Whisper.installed() || Whisper.off() || Whisper.failed || tries() >= 2) return Promise.resolve();
      return Whisper.install(onProgress);
    }
  };
  window.Whisper = Whisper;
})();
