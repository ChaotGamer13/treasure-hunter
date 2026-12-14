'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {
  app,
  BrowserWindow,
  Menu,
  ipcMain,
  nativeImage,
  session
} = require('electron');

const APP_DIR = path.join(__dirname, 'app');
const INDEX_HTML = path.join(APP_DIR, 'index.html');
const WINDOW_ICONS = [
  path.join(__dirname, 'build', 'icon.png'),
  path.join(APP_DIR, 'assets', 'images', 'chest_full.png')
];

// Allow game music/SFX to start immediately in the desktop app.
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let mainWindow = null;

function isAllowedLocalFile(targetUrl) {
  try {
    const parsed = new URL(targetUrl);
    if (parsed.protocol !== 'file:') {
      return false;
    }
    const resolvedTarget = path.resolve(decodeURIComponent(
      process.platform === 'win32'
        ? parsed.pathname.replace(/^\/([A-Za-z]:)/, '$1')
        : parsed.pathname
    ));
    const resolvedAppDir = path.resolve(APP_DIR);
    return (
      resolvedTarget === resolvedAppDir ||
      resolvedTarget.startsWith(resolvedAppDir + path.sep)
    );
  } catch {
    return false;
  }
}

function configureOfflineSession() {
  const defaultSession = session.defaultSession;

  // Block all external network requests so the game runs 100% locally/offline.
  defaultSession.webRequest.onBeforeRequest(
    { urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] },
    (_details, callback) => {
      callback({ cancel: true });
    }
  );

  // Deny unnecessary browser permissions (camera, microphone, geolocation, etc.).
  defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
    callback(false);
  });
}

function configureApplicationMenu() {
  if (process.platform === 'darwin') {
    const template = [
      {
        label: app.name,
        submenu: [
          { role: 'about' },
          { type: 'separator' },
          { role: 'togglefullscreen' },
          { type: 'separator' },
          { role: 'quit' }
        ]
      }
    ];
    Menu.setApplicationMenu(Menu.buildFromTemplate(template));
  } else {
    Menu.setApplicationMenu(null);
  }
}

function loadWindowIcon() {
  for (const iconPath of WINDOW_ICONS) {
    if (fs.existsSync(iconPath)) {
      const img = nativeImage.createFromPath(iconPath);
      if (!img.isEmpty()) {
        return img;
      }
    }
  }
  return undefined;
}

function createMainWindow() {
  const icon = loadWindowIcon();

  const win = new BrowserWindow({
    title: 'Treasure Hunter',
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    backgroundColor: '#0b0e14',
    show: false,
    autoHideMenuBar: true,
    icon,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      devTools: !app.isPackaged
    }
  });

  win.setMenuBarVisibility(false);

  win.once('ready-to-show', () => {
    win.show();
    win.focus();
  });

  // Block popups and external window creation.
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  // Prevent navigation away from the local game directory.
  win.webContents.on('will-navigate', (event, targetUrl) => {
    if (!isAllowedLocalFile(targetUrl)) {
      event.preventDefault();
    }
  });

  // Desktop keyboard shortcuts (F11 for native fullscreen, Ctrl/Cmd+Q to quit).
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;

    if (input.key === 'F11' && !input.alt && !input.control && !input.meta) {
      event.preventDefault();
      win.setFullScreen(!win.isFullScreen());
      return;
    }

    if (
      input.key.toLowerCase() === 'q' &&
      (input.control || input.meta) &&
      !input.alt
    ) {
      event.preventDefault();
      app.quit();
    }
  });

  const notifyFullscreen = () => {
    if (!win.isDestroyed()) {
      win.webContents.send('desktop:fullscreen-changed', win.isFullScreen());
    }
  };

  win.on('enter-full-screen', notifyFullscreen);
  win.on('leave-full-screen', notifyFullscreen);
  win.on('enter-html-full-screen', notifyFullscreen);
  win.on('leave-html-full-screen', notifyFullscreen);

  win.on('closed', () => {
    if (mainWindow === win) {
      mainWindow = null;
    }
  });

  win.loadFile(INDEX_HTML);
  return win;
}

function registerIpcHandlers() {
  ipcMain.handle('desktop:is-fullscreen', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    return win ? win.isFullScreen() : false;
  });

  ipcMain.handle('desktop:set-fullscreen', (event, enabled) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win) return false;
    win.setFullScreen(Boolean(enabled));
    return win.isFullScreen();
  });

  ipcMain.handle('desktop:toggle-fullscreen', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win) return false;
    win.setFullScreen(!win.isFullScreen());
    return win.isFullScreen();
  });

  ipcMain.on('desktop:quit', () => {
    app.quit();
  });
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();

if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) {
      mainWindow.restore();
    }
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    configureOfflineSession();
    configureApplicationMenu();
    registerIpcHandlers();
    mainWindow = createMainWindow();
  });

  app.on('window-all-closed', () => {
    app.quit();
  });
}
