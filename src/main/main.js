const { app, BrowserWindow, ipcMain, globalShortcut } = require('electron');
const path = require('node:path');
const { createOutputServer } = require('../server/output-server');

let mainWindow;
let outputServer;

const createMainWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 780,
    minWidth: 960,
    minHeight: 620,
    title: 'Telestrator',
    backgroundColor: '#101214',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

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

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  outputServer?.close();
});

