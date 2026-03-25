import { app, BrowserWindow, ipcMain, shell } from 'electron';
import path from 'path';
import { registerAuthHandlers } from './ipc/auth.ipc';
import { registerEmailHandlers } from './ipc/email.ipc';
import { registerCategorizeHandlers } from './ipc/categorize.ipc';
import { registerSettingsHandlers } from './ipc/settings.ipc';
import { getStore } from './services/store.service';
import * as emailProvider from './services/email-provider';

// Load .env only in dev mode
if (!app.isPackaged) {
  try {
    const { config } = require('dotenv');
    config({ path: path.join(__dirname, '../../.env'), override: true });
  } catch {}
}

async function autoReconnect() {
  try {
    const store = getStore();
    const imapConfig = store.get('imapConfig') as any;
    if (imapConfig?.auth?.user && imapConfig?.auth?.pass) {
      console.log('Auto-reconnecting to', imapConfig.auth.user);
      await emailProvider.connect('imap', imapConfig);
      console.log('Auto-reconnect successful');
    }
  } catch (err: any) {
    console.error('Auto-reconnect failed:', err.message);
  }
}

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: 'Clean Mailer',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  const isDev = !app.isPackaged;

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    // mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  // Auto-reconnect from saved settings
  autoReconnect();

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Register all IPC handlers
registerAuthHandlers(ipcMain);
registerEmailHandlers(ipcMain);
registerCategorizeHandlers(ipcMain);
registerSettingsHandlers(ipcMain);

ipcMain.handle('shell:open-external', (_event, url: string) => {
  return shell.openExternal(url);
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  app.quit();
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});
