const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('telestrator', {
  getOutputInfo: () => ipcRenderer.invoke('output:get-info'),
  updateOutputState: (state) => ipcRenderer.send('output:update-state', state),
  setPassThrough: (shouldPassThrough) => ipcRenderer.send('overlay:set-pass-through', shouldPassThrough),
  minimize: () => ipcRenderer.send('window:minimize'),
  close: () => ipcRenderer.send('window:close'),
  onClearShortcut: (callback) => ipcRenderer.on('shortcut:clear', callback),
  onUndoShortcut: (callback) => ipcRenderer.on('shortcut:undo', callback),
  onToggleDrawModeShortcut: (callback) => ipcRenderer.on('shortcut:toggle-draw-mode', callback)
});
