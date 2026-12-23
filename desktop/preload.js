// Tells the web app it's running in the Windows desktop app and where the files built into it are.
const { contextBridge, ipcRenderer } = require('electron');
const arg = process.argv.find(a => a.startsWith('--jhub-version='));
contextBridge.exposeInMainWorld('jhubDesktop', {
  version: arg ? arg.split('=')[1] : '',
  bundle: process.argv.includes('--jhub-bundle') ? 'michi://bundle/' : '',
  platform: process.platform,
  retry: () => ipcRenderer.send('retry')
});
