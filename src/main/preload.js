const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('telestrator', {
  getOutputInfo: () => ipcRenderer.invoke('output:get-info'),
  listDisplays: () => ipcRenderer.invoke('displays:list'),
  overlayReady: () => ipcRenderer.send('overlay:ready'),
  updateOutputState: (state) => ipcRenderer.send('output:update-state', state),
  setToolState: (state) => ipcRenderer.send('toolbar:set-tool-state', state),
  undo: () => ipcRenderer.send('toolbar:undo'),
  redo: () => ipcRenderer.send('toolbar:redo'),
  clear: () => ipcRenderer.send('toolbar:clear'),
  setBackground: (background) => ipcRenderer.send('toolbar:set-background', background),
  setPassThrough: (shouldPassThrough) => ipcRenderer.send('toolbar:set-pass-through', shouldPassThrough),
  setDisplay: (displayId) => ipcRenderer.send('toolbar:set-display', displayId),
  setExpanded: (expanded) => ipcRenderer.send('toolbar:set-expanded', expanded),
  setInteractiveRegions: (rects) => ipcRenderer.send('toolbar:set-interactive-regions', rects),
  minimize: () => ipcRenderer.send('window:minimize'),
  close: () => ipcRenderer.send('window:close'),
  onOverlaySetToolState: (callback) => ipcRenderer.on('overlay:set-tool-state', (_event, state) => callback(state)),
  onOverlayUndo: (callback) => ipcRenderer.on('overlay:undo', callback),
  onOverlayRedo: (callback) => ipcRenderer.on('overlay:redo', callback),
  onOverlayClear: (callback) => ipcRenderer.on('overlay:clear', callback),
  onOverlaySetBackground: (callback) => ipcRenderer.on('overlay:set-background', (_event, background) => callback(background)),
  onOverlaySetDrawingState: (callback) => ipcRenderer.on('overlay:set-drawing-state', (_event, state) => callback(state)),
  onOverlaySetPassThrough: (callback) => ipcRenderer.on('overlay:set-pass-through', (_event, shouldPassThrough) => callback(shouldPassThrough)),
  onToolbarDockSide: (callback) => ipcRenderer.on('toolbar:dock-side', (_event, side) => callback(side)),
  onToolbarToggleDrawMode: (callback) => ipcRenderer.on('toolbar:toggle-draw-mode', callback),
  onToolbarShortcut: (callback) => ipcRenderer.on('toolbar:shortcut', (_event, shortcut) => callback(shortcut))
});
