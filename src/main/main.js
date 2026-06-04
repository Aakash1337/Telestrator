const { app, BrowserWindow, ipcMain, globalShortcut, screen } = require('electron');
const path = require('node:path');
const { createOutputServer } = require('../server/output-server');

let toolbarWindow;
let outputServer;
let selectedDisplayId = null;
let useAllDisplays = false;
let overlaysHidden = false;
let isPassThroughMode = false;
let passThroughTransitionId = 0;
let toolbarDockSide = 'left';

const overlayWindows = new Map();
const overlayDisplayIds = new WeakMap();
const readyOverlayWindows = new WeakSet();
const displayDrawingStates = new Map();

const sharedOverlayState = {
  toolState: {
    tool: 'pen',
    color: '#33d17a',
    size: 6
  },
  background: 'transparent'
};

const clone = (value) => JSON.parse(JSON.stringify(value));

const createEmptyDrawingState = () => ({
  strokes: [],
  redoStack: [],
  activeStroke: null
});

const normalizeDrawingState = (state) => ({
  strokes: Array.isArray(state?.strokes) ? state.strokes : [],
  redoStack: Array.isArray(state?.redoStack) ? state.redoStack : [],
  activeStroke: state?.activeStroke ?? null
});

const getStoredDrawingState = (displayId) => {
  if (!displayDrawingStates.has(displayId)) {
    displayDrawingStates.set(displayId, createEmptyDrawingState());
  }

  return clone(displayDrawingStates.get(displayId));
};

const setStoredDrawingState = (displayId, state) => {
  displayDrawingStates.set(displayId, clone(normalizeDrawingState(state)));
};

const getDisplaySummaries = () => {
  const primaryDisplay = screen.getPrimaryDisplay();

  return screen.getAllDisplays().map((display, index) => ({
    id: display.id,
    label: `${index + 1}: ${display.size.width}x${display.size.height}${display.id === primaryDisplay.id ? ' (Primary)' : ''}`,
    isPrimary: display.id === primaryDisplay.id,
    bounds: display.bounds,
    workArea: display.workArea
  }));
};

const getSelectedDisplay = () => {
  const displays = screen.getAllDisplays();
  const primaryDisplay = screen.getPrimaryDisplay();

  return displays.find((display) => display.id === selectedDisplayId) ?? primaryDisplay;
};

const getTargetDisplays = () => {
  if (useAllDisplays) {
    return screen.getAllDisplays();
  }

  return [getSelectedDisplay()];
};

const getTargetDisplayIds = () => new Set(getTargetDisplays().map((display) => display.id));

const isTargetDisplayId = (displayId) => getTargetDisplayIds().has(displayId);

const setOverlayPassThrough = (overlayWindow, shouldPassThrough) => {
  if (!overlayWindow || overlayWindow.isDestroyed()) {
    return;
  }

  if (shouldPassThrough) {
    overlayWindow.setIgnoreMouseEvents(true, { forward: true });
    return;
  }

  overlayWindow.setIgnoreMouseEvents(false);
};

const sendOverlayPassThroughState = (overlayWindow, shouldPassThrough) => {
  if (!overlayWindow || overlayWindow.isDestroyed() || !readyOverlayWindows.has(overlayWindow)) {
    return;
  }

  overlayWindow.webContents.send('overlay:set-pass-through', shouldPassThrough);
};

const configureOverlayWindow = (overlayWindow, display) => {
  overlayWindow.setBounds(display.bounds);
  overlayWindow.setAlwaysOnTop(true, 'screen-saver', 0);
  setOverlayPassThrough(overlayWindow, isPassThroughMode);
};

const bringToolbarToFront = () => {
  if (!toolbarWindow || toolbarWindow.isDestroyed()) {
    return;
  }

  toolbarWindow.setAlwaysOnTop(true, 'screen-saver', 1);
  toolbarWindow.show();
  toolbarWindow.moveTop();
};

const bringToolbarToFrontSoon = () => {
  bringToolbarToFront();
  setTimeout(bringToolbarToFront, 0);
  setTimeout(bringToolbarToFront, 75);
};

const buildOutputState = () => {
  const targetDisplays = getTargetDisplays();

  if (targetDisplays.length === 1) {
    return {
      ...getStoredDrawingState(targetDisplays[0].id),
      background: sharedOverlayState.background
    };
  }

  const states = targetDisplays.map((display) => getStoredDrawingState(display.id));
  const activeStrokes = states.map((state) => state.activeStroke).filter(Boolean);

  return {
    strokes: states.flatMap((state) => state.strokes),
    activeStroke: activeStrokes.length === 1 ? activeStrokes[0] : null,
    background: sharedOverlayState.background
  };
};

const broadcastOutputState = () => {
  outputServer?.broadcastState(buildOutputState());
};

const syncOverlayWindow = (overlayWindow) => {
  if (!overlayWindow || overlayWindow.isDestroyed() || !readyOverlayWindows.has(overlayWindow)) {
    return;
  }

  const displayId = overlayDisplayIds.get(overlayWindow);
  overlayWindow.webContents.send('overlay:set-tool-state', sharedOverlayState.toolState);
  overlayWindow.webContents.send('overlay:set-background', sharedOverlayState.background);
  overlayWindow.webContents.send('overlay:set-pass-through', isPassThroughMode);
  overlayWindow.webContents.send('overlay:set-drawing-state', getStoredDrawingState(displayId));
  setOverlayPassThrough(overlayWindow, isPassThroughMode);
};

const showOverlayWindow = (overlayWindow, display) => {
  configureOverlayWindow(overlayWindow, display);

  if (!readyOverlayWindows.has(overlayWindow)) {
    return;
  }

  overlayWindow.showInactive();
  overlayWindow.moveTop();
  syncOverlayWindow(overlayWindow);
  bringToolbarToFrontSoon();
};

const createOverlayWindow = (display) => {
  const overlayWindow = new BrowserWindow({
    x: display.bounds.x,
    y: display.bounds.y,
    width: display.bounds.width,
    height: display.bounds.height,
    title: `Telestrator Overlay ${display.id}`,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    focusable: false,
    hasShadow: false,
    show: false,
    skipTaskbar: true,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  overlayDisplayIds.set(overlayWindow, display.id);
  configureOverlayWindow(overlayWindow, display);
  overlayWindow.loadFile(path.join(__dirname, '../renderer/overlay.html'), {
    query: { displayId: String(display.id) }
  });

  overlayWindow.webContents.once('did-finish-load', () => {
    configureOverlayWindow(overlayWindow, display);

    if (!overlaysHidden && isTargetDisplayId(display.id)) {
      showOverlayWindow(overlayWindow, display);
      bringToolbarToFront();
    }
  });

  overlayWindow.on('closed', () => {
    if (overlayWindows.get(display.id) === overlayWindow) {
      overlayWindows.delete(display.id);
    }
  });

  overlayWindows.set(display.id, overlayWindow);
  return overlayWindow;
};

const ensureOverlayWindow = (display) => {
  const existing = overlayWindows.get(display.id);

  if (existing && !existing.isDestroyed()) {
    configureOverlayWindow(existing, display);
    return existing;
  }

  return createOverlayWindow(display);
};

const closeOverlayWindow = (displayId) => {
  const overlayWindow = overlayWindows.get(displayId);

  if (!overlayWindow || overlayWindow.isDestroyed()) {
    overlayWindows.delete(displayId);
    return;
  }

  setOverlayPassThrough(overlayWindow, true);
  overlayWindow.hide();
  overlayWindows.delete(displayId);
  overlayWindow.close();
};

const closeAllOverlayWindows = () => {
  for (const displayId of [...overlayWindows.keys()]) {
    closeOverlayWindow(displayId);
  }
};

const reconcileOverlayWindows = ({ recreate = false } = {}) => {
  if (recreate) {
    closeAllOverlayWindows();
  }

  const targetDisplays = getTargetDisplays();
  const targetDisplayIds = new Set(targetDisplays.map((display) => display.id));

  for (const displayId of [...overlayWindows.keys()]) {
    if (!targetDisplayIds.has(displayId)) {
      closeOverlayWindow(displayId);
    }
  }

  if (overlaysHidden) {
    return;
  }

  for (const display of targetDisplays) {
    showOverlayWindow(ensureOverlayWindow(display), display);
  }

  bringToolbarToFront();
  broadcastOutputState();
};

const sendToTargetOverlays = (channel, ...args) => {
  for (const display of getTargetDisplays()) {
    const overlayWindow = overlayWindows.get(display.id);

    if (overlayWindow && !overlayWindow.isDestroyed() && readyOverlayWindows.has(overlayWindow)) {
      overlayWindow.webContents.send(channel, ...args);
    }
  }
};

const syncDrawingStateToTargetOverlays = () => {
  for (const display of getTargetDisplays()) {
    const overlayWindow = overlayWindows.get(display.id);

    if (overlayWindow && !overlayWindow.isDestroyed() && readyOverlayWindows.has(overlayWindow)) {
      overlayWindow.webContents.send('overlay:set-drawing-state', getStoredDrawingState(display.id));
    }
  }

  broadcastOutputState();
};

const updateTargetDrawingStates = (mutator) => {
  for (const display of getTargetDisplays()) {
    const drawingState = getStoredDrawingState(display.id);
    mutator(drawingState);
    setStoredDrawingState(display.id, drawingState);
  }

  syncDrawingStateToTargetOverlays();
};

const setTargetOverlaysPassThrough = (shouldPassThrough) => {
  const nextPassThroughMode = Boolean(shouldPassThrough);
  isPassThroughMode = nextPassThroughMode;
  passThroughTransitionId += 1;
  const transitionId = passThroughTransitionId;

  for (const overlayWindow of overlayWindows.values()) {
    setOverlayPassThrough(overlayWindow, true);
  }

  const applyRendererStateToTargets = () => {
    if (transitionId !== passThroughTransitionId) {
      return;
    }

    for (const display of getTargetDisplays()) {
      const overlayWindow = ensureOverlayWindow(display);
      sendOverlayPassThroughState(overlayWindow, nextPassThroughMode);
    }

    bringToolbarToFrontSoon();
  };

  updateDrawingShortcuts();
  bringToolbarToFrontSoon();

  if (nextPassThroughMode) {
    applyRendererStateToTargets();
    return;
  }

  applyRendererStateToTargets();

  setTimeout(() => {
    if (transitionId !== passThroughTransitionId) {
      return;
    }

    for (const display of getTargetDisplays()) {
      setOverlayPassThrough(ensureOverlayWindow(display), false);
    }

    bringToolbarToFrontSoon();
  }, 16);
};

const TOOLBAR_COLLAPSED_WIDTH = 92;
const TOOLBAR_EXPANDED_WIDTH = 320;
const TOOLBAR_HEIGHT = 720;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const setToolbarWidth = (width) => {
  if (!toolbarWindow || toolbarWindow.isDestroyed()) {
    return;
  }

  const bounds = toolbarWindow.getBounds();
  const display = screen.getDisplayMatching(bounds);
  const workArea = display.workArea;
  const currentRight = bounds.x + bounds.width;
  const workAreaRight = workArea.x + workArea.width;
  const shouldDockRight = toolbarDockSide === 'right' || bounds.x + width > workAreaRight;
  const nextRight = shouldDockRight ? currentRight : bounds.x + width;
  const nextX = shouldDockRight
    ? clamp(nextRight - width, workArea.x, workAreaRight - width)
    : clamp(bounds.x, workArea.x, workAreaRight - width);

  toolbarDockSide = shouldDockRight ? 'right' : 'left';

  toolbarWindow.setBounds({
    x: nextX,
    y: bounds.y,
    width,
    height: bounds.height
  });
  toolbarWindow.webContents.send('toolbar:dock-side', toolbarDockSide);
};

const setToolbarInteractiveRegions = (rects) => {
  if (!toolbarWindow || toolbarWindow.isDestroyed() || typeof toolbarWindow.setShape !== 'function') {
    return;
  }

  const normalizedRects = Array.isArray(rects)
    ? rects
      .map((rect) => ({
        x: Math.max(0, Math.round(Number(rect?.x) || 0)),
        y: Math.max(0, Math.round(Number(rect?.y) || 0)),
        width: Math.max(0, Math.round(Number(rect?.width) || 0)),
        height: Math.max(0, Math.round(Number(rect?.height) || 0))
      }))
      .filter((rect) => rect.width > 0 && rect.height > 0)
    : [];

  toolbarWindow.setShape(normalizedRects);
};

const createToolbarWindow = () => {
  toolbarWindow = new BrowserWindow({
    width: TOOLBAR_COLLAPSED_WIDTH,
    height: TOOLBAR_HEIGHT,
    x: 40,
    y: 40,
    title: 'Telestrator Tools',
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  toolbarWindow.setAlwaysOnTop(true, 'screen-saver', 1);
  toolbarWindow.loadFile(path.join(__dirname, '../renderer/toolbar.html'));
  toolbarWindow.once('ready-to-show', () => {
    reconcileOverlayWindows();
    bringToolbarToFront();
  });

  toolbarWindow.on('closed', () => {
    closeAllOverlayWindows();
    toolbarWindow = null;
  });

  bringToolbarToFront();
};

const forwardShortcut = (shortcut) => {
  toolbarWindow?.webContents.send('toolbar:shortcut', shortcut);
};

const registerShortcut = (accelerator, shortcut) => {
  globalShortcut.register(accelerator, () => forwardShortcut(shortcut));
};

const drawingShortcuts = [
  ['CommandOrControl+Z', 'Ctrl+Z'],
  ['CommandOrControl+Y', 'Ctrl+Y'],
  ['CommandOrControl+C', 'Ctrl+C'],
  ['CommandOrControl+V', 'Ctrl+V'],
  ['CommandOrControl+Shift+F', 'Ctrl+Shift+F'],
  ['CommandOrControl+Shift+3', 'Ctrl+Shift+3'],
  ['CommandOrControl+Shift+L', 'Ctrl+Shift+L'],
  ['CommandOrControl+Shift+W', 'Ctrl+Shift+W'],
  ['E', 'E'],
  ['W', 'W'],
  ['K', 'K'],
  ['P', 'P'],
  ['H', 'H'],
  ['X', 'X'],
  ['A', 'A'],
  ['L', 'L'],
  ['R', 'R'],
  ['O', 'O']
];

const updateDrawingShortcuts = () => {
  for (const [accelerator] of drawingShortcuts) {
    globalShortcut.unregister(accelerator);
  }

  if (isPassThroughMode) {
    return;
  }

  for (const [accelerator, shortcut] of drawingShortcuts) {
    registerShortcut(accelerator, shortcut);
  }
};

app.whenReady().then(async () => {
  selectedDisplayId = screen.getPrimaryDisplay().id;
  outputServer = await createOutputServer();
  createToolbarWindow();
  reconcileOverlayWindows();

  registerShortcut('CommandOrControl+Shift+D', 'Ctrl+Shift+D');
  updateDrawingShortcuts();

  globalShortcut.register('CommandOrControl+Shift+H', () => {
    overlaysHidden = !overlaysHidden;

    if (overlaysHidden) {
      for (const overlayWindow of overlayWindows.values()) {
        overlayWindow.hide();
      }
      toolbarWindow?.hide();
      return;
    }

    reconcileOverlayWindows();
    toolbarWindow?.show();
  });

  screen.on('display-added', () => reconcileOverlayWindows({ recreate: true }));
  screen.on('display-removed', () => reconcileOverlayWindows({ recreate: true }));
  screen.on('display-metrics-changed', () => reconcileOverlayWindows({ recreate: true }));

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createToolbarWindow();
      reconcileOverlayWindows();
    }
  });
});

ipcMain.handle('output:get-info', () => outputServer?.info ?? null);

ipcMain.handle('displays:list', () => ({
  selectedDisplayId: useAllDisplays ? 'all' : getSelectedDisplay().id,
  displays: getDisplaySummaries()
}));

ipcMain.on('output:update-state', (event, state) => {
  const overlayWindow = BrowserWindow.fromWebContents(event.sender);

  if (!overlayWindow || overlayWindow.isDestroyed() || !readyOverlayWindows.has(overlayWindow)) {
    return;
  }

  const displayId = overlayDisplayIds.get(overlayWindow);
  if (displayId === undefined) {
    return;
  }

  setStoredDrawingState(displayId, state);
  broadcastOutputState();
  bringToolbarToFront();
});

ipcMain.on('overlay:ready', (event) => {
  const overlayWindow = BrowserWindow.fromWebContents(event.sender);

  if (!overlayWindow || overlayWindow.isDestroyed()) {
    return;
  }

  const displayId = overlayDisplayIds.get(overlayWindow);
  const display = screen.getAllDisplays().find((candidate) => candidate.id === displayId);

  readyOverlayWindows.add(overlayWindow);

  if (!display || overlaysHidden || !isTargetDisplayId(displayId)) {
    setOverlayPassThrough(overlayWindow, true);
    overlayWindow.hide();
    return;
  }

  showOverlayWindow(overlayWindow, display);
  bringToolbarToFront();
});

ipcMain.on('toolbar:set-tool-state', (_event, state) => {
  sharedOverlayState.toolState = state;
  sendToTargetOverlays('overlay:set-tool-state', state);
});

ipcMain.on('toolbar:undo', () => {
  updateTargetDrawingStates((drawingState) => {
    const stroke = drawingState.strokes.pop();

    if (stroke) {
      drawingState.redoStack.push(stroke);
    }

    drawingState.activeStroke = null;
  });
});

ipcMain.on('toolbar:redo', () => {
  updateTargetDrawingStates((drawingState) => {
    const stroke = drawingState.redoStack.pop();

    if (stroke) {
      drawingState.strokes.push(stroke);
    }

    drawingState.activeStroke = null;
  });
});

ipcMain.on('toolbar:clear', () => {
  updateTargetDrawingStates((drawingState) => {
    if (drawingState.strokes.length > 0) {
      drawingState.redoStack = [...drawingState.strokes];
    }

    drawingState.strokes = [];
    drawingState.activeStroke = null;
  });
});

ipcMain.on('toolbar:set-background', (_event, background) => {
  sharedOverlayState.background = background;
  sendToTargetOverlays('overlay:set-background', background);
  broadcastOutputState();
});

ipcMain.on('toolbar:set-pass-through', (_event, shouldPassThrough) => {
  setTargetOverlaysPassThrough(shouldPassThrough);
});

ipcMain.on('toolbar:set-display', (_event, displayId) => {
  useAllDisplays = displayId === 'all';
  selectedDisplayId = useAllDisplays ? null : Number(displayId);
  reconcileOverlayWindows({ recreate: true });
});

ipcMain.on('window:minimize', () => {
  toolbarWindow?.minimize();
});

ipcMain.on('window:close', () => {
  toolbarWindow?.close();
});

ipcMain.on('toolbar:set-expanded', (_event, expanded) => {
  setToolbarWidth(expanded ? TOOLBAR_EXPANDED_WIDTH : TOOLBAR_COLLAPSED_WIDTH);
});

ipcMain.on('toolbar:set-interactive-regions', (_event, rects) => {
  setToolbarInteractiveRegions(rects);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  outputServer?.close();
});
