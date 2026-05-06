const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronBrowser', {
  navigate: (url) => ipcRenderer.invoke('browser:navigate', url),
  setBypass: (enabled) => ipcRenderer.invoke('browser:set-bypass', enabled)
});
