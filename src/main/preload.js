const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('telestrator', {
  getOutputInfo: () => ipcRenderer.invoke('output:get-info'),
  updateOutputState: (state) => ipcRenderer.send('output:update-state', state),
  onClearShortcut: (callback) => ipcRenderer.on('shortcut:clear', callback),
  onUndoShortcut: (callback) => ipcRenderer.on('shortcut:undo', callback)
});

