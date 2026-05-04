const { app, BrowserWindow, ipcMain, globalShortcut } = require('electron');
const path = require('node:path');
const { createOutputServer } = require('../server/output-server');

let mainWindow;
let outputServer;

const createMainWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 780,
    title: 'Telestrator',
    transparent: true,
    frame: false,
    fullscreen: true,
    alwaysOnTop: true,
    hasShadow: false,
    skipTaskbar: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.setAlwaysOnTop(true, 'screen-saver');
  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
};

app.whenReady().then(async () => {
  outputServer = await createOutputServer();
  createMainWindow();

  globalShortcut.register('CommandOrControl+Shift+C', () => {
    mainWindow?.webContents.send('shortcut:clear');
  });

  globalShortcut.register('CommandOrControl+Shift+Z', () => {
    mainWindow?.webContents.send('shortcut:undo');
  });

  globalShortcut.register('CommandOrControl+Shift+D', () => {
    mainWindow?.webContents.send('shortcut:toggle-draw-mode');
  });

  globalShortcut.register('CommandOrControl+Shift+H', () => {
    if (!mainWindow) {
      return;
    }

    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.showInactive();
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

ipcMain.handle('output:get-info', () => outputServer?.info ?? null);

ipcMain.on('output:update-state', (_event, state) => {
  outputServer?.broadcastState(state);
});

ipcMain.on('overlay:set-pass-through', (_event, shouldPassThrough) => {
  mainWindow?.setIgnoreMouseEvents(Boolean(shouldPassThrough), { forward: true });
});

ipcMain.on('window:minimize', () => {
  mainWindow?.minimize();
});

ipcMain.on('window:close', () => {
  mainWindow?.close();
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
