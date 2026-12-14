'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopApp', Object.freeze({
  isDesktop: true,
  isFullscreen: () => ipcRenderer.invoke('desktop:is-fullscreen'),
  setFullscreen: (enabled) => ipcRenderer.invoke('desktop:set-fullscreen', Boolean(enabled)),
  toggleFullscreen: () => ipcRenderer.invoke('desktop:toggle-fullscreen'),
  onFullscreenChange: (callback) => {
    if (typeof callback !== 'function') {
      return () => {};
    }
    const listener = (_event, isFullscreen) => {
      callback(Boolean(isFullscreen));
    };
    ipcRenderer.on('desktop:fullscreen-changed', listener);
    return () => {
      ipcRenderer.removeListener('desktop:fullscreen-changed', listener);
    };
  },
  quit: () => ipcRenderer.send('desktop:quit')
}));
