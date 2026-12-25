const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('lupoLauncher', {
  downloadUpdate: () => ipcRenderer.invoke('updater:download'),
  installUpdate: () => ipcRenderer.invoke('updater:install'),
  launchGame: () => ipcRenderer.invoke('game:launch'),
  onStatus: callback => ipcRenderer.on('updater:status', (_event, data) => callback(data)),
  onProgress: callback => ipcRenderer.on('updater:progress', (_event, data) => callback(data))
});
