// Michi for Windows: a window around the live web app, so lessons and fixes arrive
// without reinstalling. Everything big (recorded sentences, the speech checker, fonts, stroke order) is built
// into the installer as bundle.asar (tools/desktop_bundle.js), and the page reads it from michi://bundle/.
const { app, BrowserWindow, shell, session, Menu, ipcMain, protocol, net } = require('electron');
const path = require('path');
const fs = require('fs');

const APP_URL = 'https://joeljefferson2508-lab.github.io/Japanese-Study-App/';
const APP_ORIGIN = new URL(APP_URL).origin;
const APP_PATH = new URL(APP_URL).pathname;
const isApp = u => { try { const x = new URL(u); return x.origin === APP_ORIGIN && x.pathname.startsWith(APP_PATH); } catch { return false; } };

// Keep the data folder from before the rename to Michi, so saved progress and downloads stay.
app.setPath('userData', path.join(app.getPath('appData'), 'Japanese Study Hub'));

if (!app.requestSingleInstanceLock()) { app.quit(); }

// ---- built-in files ----
const BUNDLE = app.isPackaged ? path.join(process.resourcesPath, 'bundle.asar') : path.join(__dirname, 'bundle.asar');
const hasBundle = fs.existsSync(path.join(BUNDLE, 'web', 'index.html'));
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', webmanifest: 'application/manifest+json', txt: 'text/plain; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', mp3: 'audio/mpeg', woff2: 'font/woff2', wasm: 'application/wasm' };
protocol.registerSchemesAsPrivileged([{ scheme: 'michi', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
async function bundled(rel, range) {
  const file = path.join(BUNDLE, path.normalize('/' + rel)); // normalized from the root, so ../ can't leave the bundle
  const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Expose-Headers': '*' };
  try {
    const { size } = await fs.promises.stat(file), m = /^bytes=(\d+)-(\d*)$/.exec(range || '');
    const from = m ? +m[1] : 0, to = m && m[2] ? Math.min(+m[2], size - 1) : size - 1;
    if (from > to && size) return new Response('', { status: 416, headers: { ...headers, 'Content-Range': 'bytes */' + size } });
    const all = await fs.promises.readFile(file), body = m ? all.subarray(from, to + 1) : all;
    return new Response(body, { status: m ? 206 : 200, headers: { ...headers, 'Accept-Ranges': 'bytes', 'Content-Type': TYPES[path.extname(file).slice(1)] || 'application/octet-stream', 'Content-Length': String(body.length), ...(m ? { 'Content-Range': `bytes ${from}-${to}/${size}` } : {}) } });
  } catch { return new Response('', { status: 404, headers }); }
}
const relPath = (url, base = '/') => { try { return decodeURIComponent(new URL(url).pathname.slice(base.length)); } catch { return ''; } };
// Opened with no connection before the page was ever saved: answer the app's own address from the built-in copy
// until the app is closed. Same address, so progress made now is still there when the live version loads next time.
let usingCopy = false;
function useBuiltInCopy() {
  if (!hasBundle || usingCopy) return false;
  usingCopy = true;
  session.defaultSession.protocol.handle('https', req => req.method === 'GET' && isApp(req.url)
    ? bundled('web/' + (relPath(req.url, APP_PATH) || 'index.html'))
    : net.fetch(req, { bypassCustomProtocolHandlers: true }));
  return true;
}

let win;
const stateFile = () => path.join(app.getPath('userData'), 'window.json');
const loadState = () => { try { return JSON.parse(fs.readFileSync(stateFile(), 'utf8')); } catch { return { width: 1200, height: 850 }; } };
const saveState = () => { if (!win || win.isDestroyed()) return; try { fs.writeFileSync(stateFile(), JSON.stringify({ ...win.getNormalBounds(), max: win.isMaximized() })); } catch {} };

function createWindow() {
  const st = loadState();
  win = new BrowserWindow({
    x: st.x, y: st.y, width: st.width || 1200, height: st.height || 850, minWidth: 380, minHeight: 500,
    title: 'Michi', backgroundColor: '#ffffff', autoHideMenuBar: true, show: false,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, spellcheck: false, additionalArguments: ['--jhub-version=' + app.getVersion(), ...(hasBundle ? ['--jhub-bundle'] : [])] }
  });
  if (st.max) win.maximize();
  win.once('ready-to-show', () => win.show());
  ['resize', 'move', 'close'].forEach(ev => win.on(ev, saveState));

  // Links to other sites (WaniKani, Claude Console, Tae Kim…) open in the normal browser
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url) && !isApp(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!isApp(url) && !url.startsWith('file:')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });

  // First launch with no connection (the service worker has nothing saved yet): use the built-in copy
  win.webContents.on('did-fail-load', (e, code, desc, url, mainFrame) => {
    if (!mainFrame || !isApp(url) || code === -3) return;
    if (useBuiltInCopy()) win.loadURL(url); else win.loadFile(path.join(__dirname, 'offline.html'));
  });
  win.loadURL(APP_URL);
}

ipcMain.on('retry', () => win && win.loadURL(APP_URL));

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

app.whenReady().then(() => {
  protocol.handle('michi', req => bundled(relPath(req.url), req.headers.get('range')));
  // The microphone (speaking practice) and clipboard are allowed for the study app only
  const allowed = ['media', 'clipboard-sanitized-write', 'clipboard-read', 'persistent-storage', 'notifications', 'fullscreen'];
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb, details) => cb(allowed.includes(perm) && isApp(details.requestingUrl || wc.getURL())));
  session.defaultSession.setPermissionCheckHandler((wc, perm, origin) => allowed.includes(perm) && origin === APP_ORIGIN);

  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'App', submenu: [
      { label: 'Home', accelerator: 'Alt+Home', click: () => win && win.loadURL(APP_URL + '#home') },
      { role: 'reload' }, { role: 'forceReload' }, { type: 'separator' },
      { label: 'Check for app updates', click: () => checkUpdates(true) },
      { role: 'toggleDevTools' }, { type: 'separator' }, { role: 'quit' }] },
    { role: 'editMenu' },
    { label: 'View', submenu: [{ role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'togglefullscreen' }] },
    { label: 'Go', submenu: [
      { label: 'Back', accelerator: 'Alt+Left', click: () => win && win.webContents.navigationHistory.canGoBack() && win.webContents.navigationHistory.goBack() },
      { label: 'Forward', accelerator: 'Alt+Right', click: () => win && win.webContents.navigationHistory.canGoForward() && win.webContents.navigationHistory.goForward() }] }
  ]));

  createWindow();
  if (app.isPackaged) setTimeout(() => checkUpdates(false), 10000);
});

app.on('window-all-closed', () => app.quit());

// Updates to the desktop shell itself (rare: the study content updates on its own) come from GitHub Releases
function checkUpdates(manual) {
  let au;
  try { au = require('electron-updater').autoUpdater; } catch { return; }
  au.autoDownload = true; au.autoInstallOnAppQuit = true;
  if (manual) {
    const { dialog } = require('electron');
    au.once('update-not-available', () => dialog.showMessageBox(win, { message: 'You have the newest version (' + app.getVersion() + ').' }));
    au.once('update-downloaded', () => dialog.showMessageBox(win, { message: 'An update was downloaded. It installs when you close the app.' }));
    au.once('error', err => dialog.showMessageBox(win, { type: 'warning', message: 'Couldn\'t check for updates: ' + (err && err.message || err) }));
  }
  au.checkForUpdates().catch(() => {});
}
