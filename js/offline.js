// Offline downloads: save every recorded sentence on this device so listening works with no connection.
// Files go in their own cache (jhub-audio), which sw.js serves first and keeps across app updates.
// In the Windows desktop app (window.jhubDesktop, from desktop/preload.js) new audio downloads by itself.
(function () {
  var JA = function () { return document.documentElement.lang === 'ja'; };
  var t = function (en, ja) { return JA() ? ja : en; };
  var get = function (k, d) { var v = localStorage.getItem(k); return v == null ? d : v; };
  var desktop = !!window.jhubDesktop;
  var Offline = {
    CACHE: 'jhub-audio',
    desktop: desktop,
    running: null,
    ok: function () { return 'caches' in window; },
    auto: function () { return get('off.auto', desktop ? '1' : '') === '1'; },
    setAuto: function (on) { localStorage.setItem('off.auto', on ? '1' : '0'); },
    index: function () { return fetch('audio/index.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : { files: {} }; }); },
    async status() {
      var idx = await Offline.index().catch(function () { return null; });
      var c = await caches.open(Offline.CACHE), keys = await c.keys();
      var have = new Set(keys.map(function (k) { return new URL(k.url).pathname.split('/').pop(); }));
      var all = idx ? Object.keys(idx.files || {}).map(function (h) { return h + '.mp3'; }) : [];
      var est = await (navigator.storage && navigator.storage.estimate ? navigator.storage.estimate().catch(function () { return null; }) : null);
      return { total: all.length, missing: all.filter(function (f) { return !have.has(f); }), saved: have.size, offline: !idx, used: est && est.usage };
    },
    // Download every recorded sentence that isn't saved yet, a few at a time. onStep(done, total) reports progress.
    async download(onStep) {
      if (Offline.running) return Offline.running;
      Offline.stopFlag = false;
      Offline.running = (async function () {
        try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
        var st = await Offline.status();
        if (st.offline) throw new Error(t('No connection right now.', '今はインターネットに接続されていません。'));
        var list = st.missing, done = 0, failed = 0, c = await caches.open(Offline.CACHE);
        // the lesson data, pitch accents and audio list, so the newest copies are saved too
        ['index.html', 'data/pitch.txt'].forEach(function (u) { fetch(u, { cache: 'no-cache' }).catch(function () {}); });
        var next = 0;
        async function worker() {
          while (next < list.length && !Offline.stopFlag) {
            var f = list[next++];
            try { var r = await fetch('audio/' + f, { cache: 'no-cache' }); if (r.ok) await c.put(new URL('audio/' + f, location.href).href, r); else failed++; } catch (e) { failed++; }
            done++; if (onStep) onStep(done, list.length);
          }
        }
        await Promise.all([1, 2, 3, 4, 5, 6].map(worker));
        return { got: done - failed, failed: failed, stopped: Offline.stopFlag };
      })();
      try { return await Offline.running; } finally { Offline.running = null; }
    },
    stop: function () { Offline.stopFlag = true; },
    clear: function () { return caches.delete(Offline.CACHE); },
    mb: function (b) { return b == null ? '' : (b / 1048576).toFixed(b > 104857600 ? 0 : 1) + ' MB'; },
    card: function () {
      if (!Offline.ok()) return '';
      return '<div class="card set" id="offcard"><h3>' + t('Offline downloads', 'オフライン用ダウンロード') + '</h3>' +
        '<p class="small mute">' + t('Save every recorded sentence on this ' + (desktop ? 'computer' : 'device') + ', so lessons, stories and listening play with no connection.',
          'すべての録音済みの例文を' + (desktop ? 'このパソコン' : 'この端末') + 'に保存し、接続がなくてもレッスン・物語・聴解の音声が再生できるようにします。') + '</p>' +
        '<p class="small" id="offstat">' + t('Checking…', '確認中…') + '</p>' +
        '<div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn pri" id="offgo" type="button">' + t('Download everything', 'すべてダウンロード') + '</button>' +
        '<button class="btn" id="offdel" type="button">' + t('Remove downloads', 'ダウンロードを削除') + '</button></div>' +
        '<label class="check" style="margin-top:8px"><input type="checkbox" id="offauto"> ' + t('Download new audio automatically', '新しい音声を自動でダウンロード') + '</label>' +
        Offline.speechHtml() +
        (desktop ? '<p class="small faint" style="margin:6px 0 0">' + t('Desktop app ', 'デスクトップアプリ ') + String(window.jhubDesktop.version || '').replace(/[^\w.\-]/g, '') + '</p>' : '') +
        '</div>';
    },
    speechHtml: function () {
      if (!window.Whisper || !Whisper.supported()) return '';
      var sz = Whisper.size();
      return '<h4 style="margin:16px 0 4px">' + t('Built-in speech checker', '内蔵の発音チェッカー') + '</h4>' +
        '<p class="small mute" style="margin:0 0 8px">' + t('Checks your speaking on this ' + (desktop ? 'computer' : 'device') + ' with the Whisper speech model: free, private, and it works offline. It\'s downloaded once.',
          'Whisper音声モデルで、' + (desktop ? 'このパソコン' : 'この端末') + '上で発音をチェックします。無料・非公開で、オフラインでも使えます。ダウンロードは一度だけです。') + '</p>' +
        '<div class="field"><label for="wsz">' + t('Accuracy', '精度') + '</label><select id="wsz">' +
        '<option value="base"' + (sz === 'base' ? ' selected' : '') + '>' + t('Standard (about 80 MB, faster)', '標準(約80MB・速い)') + '</option>' +
        '<option value="small"' + (sz === 'small' ? ' selected' : '') + '>' + t('Better (about 250 MB, best on a computer)', '高精度(約250MB・パソコン向け)') + '</option></select></div>' +
        '<p class="small" id="wstat"></p>' +
        '<div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn pri" id="wgo" type="button">' + t('Set up speech checker', '発音チェッカーを準備') + '</button>' +
        '<button class="btn" id="wdel" type="button">' + t('Remove', '削除') + '</button></div>';
    },
    bindSpeech: function (card) {
      var W = window.Whisper, st = card.querySelector('#wstat'); if (!W || !st) return;
      var go = card.querySelector('#wgo'), del = card.querySelector('#wdel'), sz = card.querySelector('#wsz');
      var show = function () {
        if (W.installing) return;
        st.textContent = W.installed() ? t('Ready. Speaking practice uses it.', '準備完了。スピーキング練習で使われます。') : W.failed ? t('It couldn\'t run on this device.', 'この端末では動作しませんでした。') : t('Not set up yet.', 'まだ準備されていません。');
        go.hidden = W.installed(); del.hidden = !W.installed() && !localStorage.getItem('whisper.ok');
      };
      var run = function () {
        go.disabled = true; localStorage.removeItem('whisper.off');
        st.textContent = t('Downloading the speech model…', '音声モデルをダウンロード中…');
        W.install(function (l, n) { if (st.isConnected && n) st.textContent = t('Downloading the speech model: ', '音声モデルをダウンロード中：') + Offline.mb(l) + ' / ' + Offline.mb(n); })
          .then(function () { if (st.isConnected) { go.disabled = false; show(); } })
          .catch(function (e) { if (st.isConnected) { go.disabled = false; st.textContent = t('Couldn\'t set it up: ', '準備できませんでした：') + e.message; } });
      };
      go.onclick = run;
      sz.onchange = function () { W.setSize(sz.value); show(); };
      del.onclick = function () { localStorage.setItem('whisper.off', '1'); W.remove().then(show); };
      if (W.installing) { go.disabled = true; st.textContent = t('Setting up in the background…', 'バックグラウンドで準備中…'); W.installing.then(show, show).then(function () { go.disabled = false; }); } else show();
    },
    bind: function (root) {
      var card = root.querySelector('#offcard'); if (!card) return;
      Offline.bindSpeech(card);
      var stat = card.querySelector('#offstat'), go = card.querySelector('#offgo'), del = card.querySelector('#offdel'), au = card.querySelector('#offauto');
      au.checked = Offline.auto(); au.onchange = function () { Offline.setAuto(au.checked); if (au.checked) start(); };
      var show = function () {
        return Offline.status().then(function (s) {
          if (!stat.isConnected) return;
          var size = s.used ? t(' Storage used: ', ' 使用中の容量：') + Offline.mb(s.used) + t('.', '。') : '';
          if (s.offline) stat.textContent = t(s.saved + ' sentences saved. Connect to check for new ones.', s.saved + '文を保存済み。新しい音声を確認するには接続してください。') + size;
          else if (!s.missing.length) stat.textContent = t('All ' + s.total + ' sentences are saved for offline.', s.total + '文すべてをオフライン用に保存済みです。') + size;
          else stat.textContent = t((s.total - s.missing.length) + ' of ' + s.total + ' sentences saved.', s.total + '文中' + (s.total - s.missing.length) + '文を保存済み。') + size;
          go.disabled = !s.offline && !s.missing.length && !Offline.running;
        }).catch(function () { stat.textContent = ''; });
      };
      var start = function () {
        if (Offline.running) { Offline.stop(); return; }
        go.disabled = false; go.textContent = t('Stop', '停止');
        Offline.download(function (d, n) { if (stat.isConnected) stat.textContent = t('Downloading ' + d + ' of ' + n + '…', n + '件中' + d + '件をダウンロード中…'); })
          .then(function (r) { if (r.failed) stat.textContent = t(r.failed + ' files didn\'t download. Try again later.', r.failed + '件がダウンロードできませんでした。後でもう一度お試しください。'); })
          .catch(function (e) { stat.textContent = e.message; })
          .then(function () { if (!go.isConnected) return; go.textContent = t('Download everything', 'すべてダウンロード'); setTimeout(show, stat.textContent.indexOf('…') > 0 ? 0 : 2500); });
      };
      go.onclick = start;
      del.onclick = function () {
        if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = t('Tap again to remove', 'もう一度押すと削除'); return; }
        Offline.stop(); Offline.clear().then(function () { delete del.dataset.sure; del.textContent = t('Remove downloads', 'ダウンロードを削除'); show(); });
      };
      if (Offline.running) { go.textContent = t('Stop', '停止'); stat.textContent = t('Downloading…', 'ダウンロード中…'); } else show();
    },
    // Called once at startup: with automatic downloads on, fetch any new audio quietly in the background.
    boot: function () {
      if (!Offline.ok() || !Offline.auto()) return;
      setTimeout(function () { if (navigator.onLine !== false) Offline.download().catch(function () {}); }, 15000);
    }
  };
  window.Offline = Offline;
})();
