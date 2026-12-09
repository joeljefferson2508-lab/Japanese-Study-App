// Michi for Windows: a window around the live web app, so lessons and fixes arrive
// without reinstalling. The web app's own service worker keeps it working offline after the first
// launch, and Settings › Offline downloads saves every recorded sentence on this computer.
const { app, BrowserWindow, shell, session, Menu, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const APP_URL = 'https://joeljefferson2508-lab.github.io/Japanese-Study-App/';
const APP_ORIGIN = new URL(APP_URL).origin;
const APP_PATH = new URL(APP_URL).pathname;
const isApp = u => { try { const x = new URL(u); return x.origin === APP_ORIGIN && x.pathname.startsWith(APP_PATH); } catch { return false; } };

// Keep the data folder from before the rename to Michi, so saved progress and downloads stay.
app.setPath('userData', path.join(app.getPath('appData'), 'Japanese Study Hub'));

if (!app.requestSingleInstanceLock()) { app.quit(); }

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
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, spellcheck: false, additionalArguments: ['--jhub-version=' + app.getVersion()] }
  });
  if (st.max) win.maximize();
  win.once('ready-to-show', () => win.show());
  ['resize', 'move', 'close'].forEach(ev => win.on(ev, saveState));

  // Links to other sites (WaniKani, Claude Console, Tae Kim…) open in the normal browser
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url) && !isApp(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!isApp(url) && !url.startsWith('file:')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });

  // First launch with no connection (the service worker has nothing saved yet): show a retry page
  win.webContents.on('did-fail-load', (e, code, desc, url, mainFrame) => {
    if (mainFrame && isApp(url) && code !== -3) win.loadFile(path.join(__dirname, 'offline.html'));
  });
  win.loadURL(APP_URL);
}

ipcMain.on('retry', () => win && win.loadURL(APP_URL));

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

app.whenReady().then(() => {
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
