// Display preferences, applied in <head> before the page paints: mode, colour theme, fonts, text size,
// contrast, motion and interface language. app.js uses window.PREFS for the Settings menu.
(function () {
  var FONTS = {
    ui: [
      ['', 'Schibsted Grotesk', '"Schibsted Grotesk"', 'Schibsted+Grotesk:wght@400;500;600;700'],
      ['jakarta', 'Plus Jakarta Sans', '"Plus Jakarta Sans"', 'Plus+Jakarta+Sans:wght@400;500;600;700;800'],
      ['atkinson', 'Atkinson Hyperlegible', '"Atkinson Hyperlegible"', 'Atkinson+Hyperlegible:wght@400;700'],
      ['lexend', 'Lexend', '"Lexend"', 'Lexend:wght@400;500;600;700;800'],
      ['zenmaru-ui', 'Zen Maru Gothic', '"Zen Maru Gothic"', 'Zen+Maru+Gothic:wght@400;500;700'],
      ['system', 'System', 'system-ui,-apple-system,"Segoe UI"', '']
    ],
    jp: [
      ['', 'Zen Kaku Gothic', '"Zen Kaku Gothic New"', 'Zen+Kaku+Gothic+New:wght@400;700'],
      ['noto', 'Noto Sans JP', '"Noto Sans JP"', 'Noto+Sans+JP:wght@400;700'],
      ['zenmaru', 'Zen Maru Gothic', '"Zen Maru Gothic"', 'Zen+Maru+Gothic:wght@400;700'],
      ['mplus', 'M PLUS Rounded 1c', '"M PLUS Rounded 1c"', 'M+PLUS+Rounded+1c:wght@400;700'],
      ['mincho', 'Shippori Mincho', '"Shippori Mincho"', 'Shippori+Mincho:wght@400;700'],
      ['klee', 'Klee One (textbook)', '"Klee One"', 'Klee+One:wght@400;600']
    ]
  };
  // Colour themes: [id, English name, Japanese name, swatch colours for the picker]
  var THEMES = [
    ['', 'Notebook', 'ノート', ['#f4f1e9', '#1d2b4f', '#bf4a30']],
    ['sakura', 'Sakura', '桜', ['#faf4f4', '#a8456a', '#d0806e']],
    ['matcha', 'Matcha', '抹茶', ['#f3f4ec', '#4c7a3d', '#b5673a']],
    ['umi', 'Ocean', '海', ['#f1f5f6', '#1f6a85', '#d0703f']],
    ['hojicha', 'Hojicha', 'ほうじ茶', ['#f6f0e6', '#7d5530', '#b0503a']],
    ['fuji', 'Wisteria', '藤', ['#f5f3f8', '#6a4f9e', '#c0577a']],
    ['sumi', 'Sumi ink', '墨', ['#f4f4f2', '#2a2a2a', '#b23a3a']]
  ];
  var D = {};
  try { D = JSON.parse(localStorage.getItem('display') || '{}') || {}; } catch (e) {}
  var R = document.documentElement;
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function pick(list, id) { for (var i = 0; i < list.length; i++) if (list[i][0] === (id || '')) return list[i]; return list[0]; }
  function loadFont(spec) {
    if (!spec || !spec[3]) return;
    var id = 'font-' + (spec[0] || 'default') + spec[3].length;
    if (document.getElementById(id)) return;
    var l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; l.crossOrigin = 'anonymous';
    l.media = 'print'; l.onload = function () { l.media = 'all'; };
    var web = 'https://fonts.googleapis.com/css2?family=' + spec[3] + '&display=swap', b = window.jhubDesktop && window.jhubDesktop.bundle;
    // the desktop app has the fonts built in (tools/desktop_bundle.js); one it doesn't have yet comes from the web
    if (b) l.onerror = function () { l.onerror = null; l.href = web; };
    l.href = b ? b + 'fonts/' + spec[3].replace(/[^A-Za-z0-9]+/g, '-') + '.css' : web;
    document.head.appendChild(l);
  }
  // Fonts used whatever the settings: the logo and headings
  var ALWAYS = [['klee', '', '', 'Klee+One:wght@400;600'], ['shippori', '', '', 'Shippori+Mincho:wght@500;600;700']];
  // The phone's status bar matches whatever is at the top of the page: the band on Home, paper elsewhere
  function bar() {
    var m = document.querySelector('meta[name=theme-color]'); if (!m || !document.body) return;
    m.content = getComputedStyle(document.querySelector('.band') || document.body).backgroundColor;
  }
  function apply() {
    R.classList.add('theme-switching');
    var dark = D.theme === 'dark' || (!D.theme && mq && mq.matches);
    R.setAttribute('data-mode', dark ? 'dark' : 'light');
    if (D.theme) R.setAttribute('data-theme', D.theme); else R.removeAttribute('data-theme');
    if (D.pal) R.setAttribute('data-pal', D.pal); else R.removeAttribute('data-pal');
    if (D.text) R.setAttribute('data-text', D.text); else R.removeAttribute('data-text');
    R.classList.toggle('hc', D.contrast === 'high');
    R.classList.toggle('reduce-motion', D.motion === 'reduce');
    var ui = pick(FONTS.ui, D.font), jp = pick(FONTS.jp, D.jpfont);
    loadFont(ui); loadFont(jp); ALWAYS.forEach(loadFont);
    R.style.setProperty('--font', ui[2] + ',' + jp[2] + ',"Hiragino Sans","Noto Sans JP",system-ui,sans-serif');
    R.style.setProperty('--jp', jp[2] + ',"Hiragino Sans","Noto Sans JP",sans-serif');
    R.lang = D.lang === 'ja' ? 'ja' : 'en';
    bar();
    setTimeout(function () { R.classList.remove('theme-switching'); }, 1);
  }
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (!D.theme) apply(); });
  apply();
  window.PREFS = {
    D: D, FONTS: FONTS, THEMES: THEMES, apply: apply, bar: bar,
    set: function (k, v) { D[k] = v; try { localStorage.setItem('display', JSON.stringify(D)); } catch (e) {} apply(); }
  };
})();
