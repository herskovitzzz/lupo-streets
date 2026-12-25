const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');

let win;
let updateAvailable = false;
let updateDownloaded = false;
let checking = false;

function send(channel, data) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, data);
}

function createWindow() {
  win = new BrowserWindow({
    width: 1180, height: 760, minWidth: 900, minHeight: 600,
    title: 'Lupo Streets',
    backgroundColor: '#101923',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  win.loadFile(path.join(__dirname, '..', 'launcher.html'));
  win.on('closed', () => { win = null; });
}

app.whenReady().then(() => {
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.allowDowngrade = false;

  autoUpdater.on('checking-for-update', () => send('updater:status', { state: 'checking' }));
  autoUpdater.on('update-available', info => {
    updateAvailable = true;
    send('updater:status', { state: 'available', version: info.version });
  });
  autoUpdater.on('update-not-available', info => {
    updateAvailable = false;
    send('updater:status', { state: 'current', version: info.version });
  });
  autoUpdater.on('download-progress', p => {
    send('updater:progress', { percent: Math.round(p.percent), transferred: p.transferred, total: p.total });
  });
  autoUpdater.on('update-downloaded', info => {
    updateDownloaded = true;
    send('updater:status', { state: 'downloaded', version: info.version });
  });
  autoUpdater.on('error', err => {
    send('updater:status', { state: 'error', message: err.message || 'Nie udało się sprawdzić aktualizacji.' });
  });

  createWindow();
  setTimeout(() => {
    if (!checking) {
      checking = true;
      autoUpdater.checkForUpdates().catch(err => {
        send('updater:status', { state: 'error', message: err.message || 'Brak połączenia z serwerem aktualizacji.' });
      });
    }
  }, 900);

  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

ipcMain.handle('updater:download', async () => {
  if (!updateAvailable) return { ok: false, message: 'Brak dostępnej aktualizacji.' };
  try { await autoUpdater.downloadUpdate(); return { ok: true }; }
  catch (e) { return { ok: false, message: e.message }; }
});

ipcMain.handle('updater:install', () => {
  if (!updateDownloaded) return false;
  autoUpdater.quitAndInstall(false, true);
  return true;
});

ipcMain.handle('game:launch', () => {
  if (updateAvailable && !updateDownloaded) return { ok: false, message: 'Najpierw zainstaluj aktualizację.' };
  if (!win) return { ok: false };
  win.loadFile(path.join(__dirname, '..', 'game', 'index.html'));
  return { ok: true };
});

ipcMain.handle('app:openExternal', (_event, url) => {
  if (typeof url === 'string' && /^https:\/\/(github\.com|netlify\.com|peerjs\.com)/.test(url)) shell.openExternal(url);
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
