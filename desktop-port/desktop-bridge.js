(function () {
  const api = window.desktopApp;
  if (!api || !api.isDesktop) return;
  if (typeof Phaser === 'undefined' || !Phaser.Scale || !Phaser.Scale.ScaleManager) return;

  const ScaleManagerProto = Phaser.Scale.ScaleManager.prototype;
  let nativeFullscreen = false;

  // Keep Phaser's isFullscreen getter synchronized with Electron's native BrowserWindow state.
  Object.defineProperty(ScaleManagerProto, 'isFullscreen', {
    get() {
      return nativeFullscreen;
    },
    configurable: true
  });

  ScaleManagerProto.startFullscreen = function () {
    api.setFullscreen(true);
  };

  ScaleManagerProto.stopFullscreen = function () {
    api.setFullscreen(false);
  };

  ScaleManagerProto.toggleFullscreen = function () {
    api.toggleFullscreen();
  };

  api.isFullscreen()
    .then((state) => {
      nativeFullscreen = Boolean(state);
    })
    .catch(() => {});

  api.onFullscreenChange((state) => {
    nativeFullscreen = Boolean(state);
    if (window.GameApp && typeof window.GameApp.focusCanvas === 'function') {
      window.GameApp.focusCanvas();
    }
  });
})();
