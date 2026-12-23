// Everything the app needs, on the device, without anyone pressing a download button.
//   Windows app: recordings, speech checker, fonts and stroke order are built into the installer
//     (tools/desktop_bundle.js) and read from window.jhubDesktop.bundle. Only recordings newer than the
//     installed version are fetched, in the background.
//   Home-screen app: the same things are saved by themselves the first time it's open with a connection.
//   Browser tab: nothing big is saved unless asked for in Settings.
// Recordings go in the cache jhub-audio, which sw.js serves first and keeps across app updates.
(function () {
  var JA = function () { return document.documentElement.lang === 'ja'; };
  var t = function (en, ja) { return JA() ? ja : en; };
  var get = function (k, d) { var v = localStorage.getItem(k); return v == null ? d : v; };
  var desktop = !!window.jhubDesktop, bundle = (desktop && window.jhubDesktop.bundle) || '';
  var installedApp = desktop || navigator.standalone === true || !!(window.matchMedia && ['standalone', 'fullscreen', 'minimal-ui'].some(function (m) { return matchMedia('(display-mode: ' + m + ')').matches; }));
  var STROKES = 'data/strokes.json?v=1';
  var own = null, pack = null;
  var n = function (x) { return Number(x).toLocaleString('en-US'); };
  // the service worker answers with a web page when it has nothing: that isn't the file that was asked for
  var good = function (r) { if (!r.ok || /text\/html/.test(r.headers.get('Content-Type') || '')) throw new Error('no data'); return r; };

  var webAudio = function (h, v) { return 'audio/' + h + '.mp3' + (v > 1 ? '?v=' + v : ''); };
  // [name, version] of a saved clip
  var clip = function (k) { var u = new URL(k.url); return [u.pathname.split('/').pop().replace('.mp3', ''), +u.searchParams.get('v') || 1]; };

  var Offline = {
    CACHE: 'jhub-audio',
    desktop: desktop,
    bundled: !!bundle,
    state: null, // what's happening now: {step:'audio'|'rest'|'speech', done, total} or {wait:'net'|'wifi'} or {failed:n}
    ok: function () { return 'caches' in window; },
    auto: function () { return get('off.auto', installedApp ? '1' : '') === '1'; },
    setAuto: function (on) { localStorage.setItem('off.auto', on ? '1' : '0'); },

    // ---- files, from the installed app when it has them ----
    // Recordings built into the desktop app: {hash: 1}
    builtIn: function () {
      if (!own) own = bundle ? fetch(bundle + 'web/audio/index.json').then(good).then(function (r) { return r.json(); }).then(function (j) { return j.files || {}; }).catch(function () { return {}; }) : Promise.resolve({});
      return own;
    },
    // v: its number in audio/index.json. A clip recorded again gets a higher one, so older saved copies aren't used.
    audioUrl: function (h, v) { return Offline.builtIn().then(function (f) { return f[h] && (!v || f[h] === v) ? bundle + 'web/audio/' + h + '.mp3' : webAudio(h, v); }); },
    // A data file: the newest, or the built-in copy with no connection
    data: function (path) {
      return fetch(path).then(good).catch(function (e) { if (!bundle) throw e; return fetch(bundle + 'web/' + path).then(good); });
    },
    // One character's strokes. With no connection a phone uses the saved file that has all of them.
    strokes: function (ch, path) {
      var json = function (r) { return r.json(); };
      if (bundle) return fetch(bundle + 'web/' + path).then(good).catch(function () { return fetch(path).then(good); }).then(json);
      return fetch(path).then(good).then(json).catch(function () {
        if (!pack) pack = caches.open('jhub-data').then(function (c) { return c.match(new URL(STROKES, location.href).href); }).then(function (r) { if (!r) throw new Error('no data'); return r.json(); });
        return pack.then(function (all) { var s = all[path.split('/').pop().replace('.json', '')]; if (!s) throw new Error('no data'); return s; }, function (e) { pack = null; throw e; });
      });
    },

    // ---- saving ----
    async status() {
      var idx = await fetch('audio/index.json', { cache: 'no-cache' }).then(good).then(function (r) { return r.json(); }).catch(function () { return null; });
      var inApp = await Offline.builtIn(), c = await caches.open(Offline.CACHE), have = new Set(Object.keys(inApp).map(function (h) { return h + inApp[h]; })), names = new Set(Object.keys(inApp));
      (await c.keys()).forEach(function (k) { var x = clip(k); have.add(x[0] + x[1]); names.add(x[0]); });
      var files = idx ? idx.files || {} : {}, all = Object.keys(files);
      return { total: all.length, files: files, missing: all.filter(function (h) { return !have.has(h + files[h]); }), saved: names.size, offline: !idx };
    },
    async saveAudio() {
      var st = await Offline.status(), next = 0, done = 0, failed = 0;
      if (st.offline) throw new Error('offline');
      var c = await caches.open(Offline.CACHE), base = st.total - st.missing.length;
      async function worker() {
        while (next < st.missing.length && !Offline.stopped) {
          var h = st.missing[next++], u = new URL(webAudio(h, st.files[h]), location.href).href;
          try { var r = await fetch(u, { cache: 'no-cache' }); if (r.ok) { if (!(await c.match(u))) await c.put(u, r); } else failed++; } catch (e) { failed++; }
          done++; set({ step: 'audio', done: base + done, total: st.total });
        }
      }
      await Promise.all([1, 2, 3, 4, 5, 6].map(worker));
      // drop copies that are now built into the desktop app, and ones replaced by a newer recording
      var inApp = await Offline.builtIn();
      await Promise.all((await c.keys()).map(function (k) { var x = clip(k), now = st.files[x[0]]; return inApp[x[0]] === x[1] || (now && now !== x[1]) ? c.delete(k) : null; }));
      return failed;
    },
    // Stroke order, and every part of the fonts in use (a page alone only fetches the characters it shows)
    async saveRest() {
      set({ step: 'rest' });
      var failed = 0;
      try {
        var d = await caches.open('jhub-data'), key = new URL(STROKES, location.href).href;
        if (!(await d.match(key))) { var sr = good(await fetch(STROKES)); if (!(await d.match(key))) await d.put(key, sr); }
      } catch (e) { failed++; }
      var css = [].map.call(document.querySelectorAll('link[id^="font-"]'), function (l) { return l.href; }), files = [];
      for (var i = 0; i < css.length; i++) {
        try { files = files.concat((await (await fetch(css[i])).text()).match(/https:\/\/fonts\.gstatic\.com\/[^)'"]+/g) || []); } catch (e) { failed++; }
      }
      var c = await caches.open('jhub-fonts'), next = 0;
      async function worker() {
        while (next < files.length && !Offline.stopped) {
          var u = files[next++];
          try { if (!(await c.match(u))) { var r = await fetch(u); if (r.ok) await c.put(u, r); else failed++; } } catch (e) { failed++; }
        }
      }
      await Promise.all([1, 2, 3, 4, 5, 6].map(worker));
      return failed;
    },
    // Save whatever isn't on this device yet. Safe to call at any time: it does nothing when all is there.
    running: null,
    save: function () {
      if (Offline.running) return Offline.running;
      Offline.stopped = false;
      Offline.running = (async function () {
        var failed = 0;
        try {
          if (navigator.onLine === false) return set({ wait: 'net' });
          var net = navigator.connection;
          if (!desktop && net && (net.saveData || net.type === 'cellular') && !Offline.asked) return set({ wait: 'wifi' });
          try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
          failed += await Offline.saveAudio();
          if (!bundle && !Offline.stopped) failed += await Offline.saveRest();
          if (window.Whisper && !Offline.stopped) await Whisper.auto(function (l, all) { set({ step: 'speech', done: l, total: all }); }).catch(function () { if (navigator.onLine === false) failed++; });
          if (bundle) await Offline.tidy();
          set(failed ? { failed: failed } : null);
        } catch (e) { set({ wait: 'net' }); }
      })().finally(function () { Offline.running = null; paint(); });
      return Offline.running;
    },
    // The speech checker downloaded before it was built into the desktop app
    async tidy() {
      if (window.Whisper && Whisper.builtIn()) { await caches.delete('transformers-cache'); await caches.delete('jhub-models'); }
    },
    async clear() {
      Offline.stopped = true; Offline.setAuto(false);
      if (Offline.running) await Promise.race([Offline.running, new Promise(function (r) { setTimeout(r, 3000); })]);
      await Promise.all([Offline.CACHE, 'jhub-data', 'jhub-models'].map(function (k) { return caches.delete(k); }));
      if (window.Whisper) await Whisper.remove();
      set(null);
    },
    mb: function (b) { return (b / 1048576).toFixed(b > 104857600 ? 0 : 1) + ' MB'; },

    // ---- Settings ----
    card: function () {
      if (!Offline.ok()) return '';
      var what = bundle ? t('The recorded sentences, speech checker, fonts and stroke order are built into the app, so lessons, stories and listening work with no connection. New recordings are added by themselves.',
          '録音済みの例文、発音チェッカー、フォント、書き順はアプリに内蔵されているので、接続がなくてもレッスン・物語・聴解が使えます。新しい録音は自動で追加されます。')
        : installedApp ? t('The recorded sentences, speech checker, fonts and stroke order are saved on this device by themselves, so lessons, stories and listening work with no connection.',
          '録音済みの例文、発音チェッカー、フォント、書き順は自動でこの端末に保存されるので、接続がなくてもレッスン・物語・聴解が使えます。')
        : t('Install Michi (on a phone, add it to your home screen) and it saves the recorded sentences, speech checker, fonts and stroke order by itself, so it works with no connection. You can save them in this browser too.',
          'Michiをインストールすると(スマホではホーム画面に追加)、録音済みの例文、発音チェッカー、フォント、書き順が自動で保存され、オフラインで使えます。このブラウザに保存することもできます。');
      return '<div class="card set" id="offcard"><h3>' + t('Works offline', 'オフラインでの利用') + '</h3><p class="small mute">' + what + '</p>' +
        '<p class="small" id="offstat" role="status">' + t('Checking…', '確認中…') + '</p>' +
        (bundle ? '' : '<div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn" id="offgo" type="button" hidden></button><button class="btn" id="offdel" type="button" hidden>' + t('Free up space', '容量を空ける') + '</button></div>') +
        speechHtml() +
        (desktop ? '<p class="small faint" style="margin:6px 0 0">' + t('Desktop app ', 'デスクトップアプリ ') + String(window.jhubDesktop.version || '').replace(/[^\w.\-]/g, '') + '</p>' : '') + '</div>';
    },
    bind: function (root) {
      var card = root.querySelector('#offcard'); if (!card) return;
      var go = card.querySelector('#offgo'), del = card.querySelector('#offdel');
      if (go) go.onclick = function () { Offline.setAuto(true); Offline.asked = true; if (window.Whisper && !Whisper.off()) Whisper.setOff(false); Offline.save(); paint(); };
      if (del) del.onclick = function () {
        if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = t('Tap again to remove the saved files', 'もう一度押すと保存したファイルを削除'); return; }
        delete del.dataset.sure; del.textContent = t('Free up space', '容量を空ける'); Offline.clear().then(paint);
      };
      bindSpeech(card); paint();
    },
    // Called once at startup, and again whenever a connection comes back
    boot: function () {
      if (!Offline.ok()) return;
      var go = function () { if (Offline.auto()) Offline.save(); };
      setTimeout(go, 6000);
      window.addEventListener('online', function () { setTimeout(go, 3000); });
      if (navigator.connection && navigator.connection.addEventListener) navigator.connection.addEventListener('change', function () { if (Offline.state && Offline.state.wait) setTimeout(go, 3000); });
    }
  };

  function set(s) { Offline.state = s; paint(); }
  var painting = 0;
  function paint() {
    var stat = document.getElementById('offstat'); if (!stat) return;
    var go = document.getElementById('offgo'), del = document.getElementById('offdel'), s = Offline.state, mine = ++painting;
    var say = function (text, canGo, label) { if (mine !== painting || !stat.isConnected) return; stat.textContent = text; if (go) { go.hidden = !canGo; go.textContent = label || t('Save everything here', 'すべてここに保存'); } };
    paintSpeech();
    if (del) del.hidden = !Offline.auto();
    if (Offline.running && s && s.step === 'audio') return say(t('Saving recorded sentences: ' + n(s.done) + ' of ' + n(s.total), '録音を保存中：' + n(s.total) + '文中' + n(s.done) + '文'));
    if (Offline.running && s && s.step === 'rest') return say(t('Saving fonts and stroke order…', 'フォントと書き順を保存中…'));
    if (Offline.running && s && s.step === 'speech') return say(t('Saving the speech checker: ', '発音チェッカーを保存中：') + Offline.mb(s.done) + ' / ' + Offline.mb(s.total));
    if (!Offline.running && !bundle && s && s.wait === 'wifi') return say(t('Waiting for Wi-Fi, to spare your mobile data.', 'モバイルデータ節約のため、Wi-Fi接続を待っています。'), true, t('Use mobile data now', '今すぐモバイルデータを使う'));
    if (!Offline.running && !bundle && s && s.failed) return say(t('Some files didn\'t save. They\'ll be tried again next time you open the app.', '一部のファイルを保存できませんでした。次にアプリを開いたときに再試行します。'), true, t('Try now', '今すぐ再試行'));
    Offline.status().then(function (x) {
      var left = x.missing.length, have = x.total - left;
      if (bundle) say(x.offline || !left ? t(n(x.saved) + ' recorded sentences ready.', n(x.saved) + '文の録音が使えます。') : t(n(have) + ' recorded sentences ready. Adding ' + n(left) + ' new ones in the background.', n(have) + '文の録音が使えます。新しい' + n(left) + '文を追加中です。'));
      else if (x.offline) say(t(n(x.saved) + ' recorded sentences saved. The rest continue when you\'re connected.', n(x.saved) + '文の録音を保存済み。残りは接続時に続けます。'));
      else if (!left && Offline.auto()) say(t('All ' + n(x.total) + ' recorded sentences are saved.', n(x.total) + '文の録音をすべて保存済みです。'));
      else say(t(n(have) + ' of ' + n(x.total) + ' recorded sentences saved.', n(x.total) + '文中' + n(have) + '文を保存済み。'), !Offline.auto());
    }).catch(function () { say(''); });
  }

  function speechHtml() {
    if (!window.Whisper || !Whisper.supported()) return '';
    var sz = Whisper.size();
    return '<h4 style="margin:16px 0 4px">' + t('Speech checker', '発音チェッカー') + '</h4>' +
      '<p class="small mute" style="margin:0 0 8px">' + t('Checks your speaking on this ' + (desktop ? 'computer' : 'device') + ' with the Whisper speech model. It\'s free and private, and works offline.',
        'Whisper音声モデルで、' + (desktop ? 'このパソコン' : 'この端末') + '上で発音をチェックします。無料・非公開で、オフラインでも使えます。') + '</p>' +
      '<label class="check"><input type="checkbox" id="won"> ' + t('Use the speech checker', '発音チェッカーを使う') + '</label>' +
      '<div class="field"><label for="wsz">' + t('Accuracy', '精度') + '</label><select id="wsz">' +
      '<option value="base"' + (sz === 'base' ? ' selected' : '') + '>' + t('Standard (faster)', '標準(速い)') + '</option>' +
      '<option value="small"' + (sz === 'small' ? ' selected' : '') + '>' + t('Better (slower, an extra 400 MB)', '高精度(遅め・追加で約400MB)') + '</option></select></div>' +
      '<p class="small" id="wstat" role="status"></p>';
  }
  var wmsg = '';
  function paintSpeech() {
    var W = window.Whisper, st = document.getElementById('wstat'), on = document.getElementById('won'); if (!W || !st) return;
    on.checked = !W.off() && !!(W.installed() || W.installing || (Offline.auto() && !W.failed && !wmsg));
    st.textContent = W.off() ? '' : W.installed() ? t('Ready. Speaking practice uses it.', '準備完了。スピーキング練習で使われます。') : wmsg || (W.failed ? t('It couldn\'t run on this device.', 'この端末では動作しませんでした。') : W.installing ? t('Getting ready…', '準備中…') : '');
  }
  function bindSpeech(card) {
    var W = window.Whisper, on = card.querySelector('#won'), sz = card.querySelector('#wsz'); if (!on) return;
    var ready = function () {
      wmsg = '';
      if (W.installed()) return paintSpeech();
      W.install(function (l, all) { wmsg = all ? t('Saving: ', '保存中：') + Offline.mb(l) + ' / ' + Offline.mb(all) : ''; paintSpeech(); })
        .then(function () { wmsg = ''; }, function (e) { wmsg = t('Couldn\'t get it ready: ', '準備できませんでした：') + e.message; }).then(paintSpeech);
      paintSpeech();
    };
    on.onchange = function () { W.setOff(!on.checked); if (on.checked) ready(); else paintSpeech(); };
    sz.onchange = function () { W.setSize(sz.value); if (!W.off()) ready(); };
  }
  window.Offline = Offline;
})();
