// Tells the web app it's running in the Windows desktop app (js/offline.js turns on automatic audio downloads).
const { contextBridge, ipcRenderer } = require('electron');
const arg = process.argv.find(a => a.startsWith('--jhub-version='));
contextBridge.exposeInMainWorld('jhubDesktop', {
  version: arg ? arg.split('=')[1] : '',
  platform: process.platform,
  retry: () => ipcRenderer.send('retry')
});
