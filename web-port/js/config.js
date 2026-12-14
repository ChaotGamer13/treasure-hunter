window.GameApp = (function () {
  const TICK_MS = 20; // 50 Hz fixed simulation step
  const WIN_DELAY_TICKS = 80; // 1.6 s pause before returning to the start menu

  const state = {
    playerCount: 2,
    muted: false,
    masterVolume: 0.5
  };

  const downCodes = new Set();
  const downKeys = new Set();
  const justPressedCodes = new Set();
  const justPressedKeys = new Set();

  const PREVENT_DEFAULT_CODES = new Set([
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'Space'
  ]);

  let bgmSound = null;
  let phaserGame = null;
  let inputInitialized = false;

  function initInput() {
    if (inputInitialized) return;
    inputInitialized = true;

    window.addEventListener(
      'keydown',
      (e) => {
        if (PREVENT_DEFAULT_CODES.has(e.code) || PREVENT_DEFAULT_CODES.has(e.key)) {
          e.preventDefault();
        }
        const keyLower = typeof e.key === 'string' ? e.key.toLowerCase() : '';
        if (!downCodes.has(e.code)) {
          justPressedCodes.add(e.code);
        }
        if (keyLower && !downKeys.has(keyLower)) {
          justPressedKeys.add(keyLower);
        }
        downCodes.add(e.code);
        if (keyLower) downKeys.add(keyLower);

        if (e.code === 'KeyM' && !e.ctrlKey && !e.altKey && !e.metaKey) {
          setMuted(!state.muted);
        }
      },
      { passive: false }
    );

    window.addEventListener('keyup', (e) => {
      downCodes.delete(e.code);
      const keyLower = typeof e.key === 'string' ? e.key.toLowerCase() : '';
      if (keyLower) downKeys.delete(keyLower);
    });

    window.addEventListener('blur', () => {
      downCodes.clear();
      downKeys.clear();
      justPressedCodes.clear();
      justPressedKeys.clear();
    });
  }

  function isKeyDown(codes, keys) {
    if (codes) {
      for (let i = 0; i < codes.length; i++) {
        if (downCodes.has(codes[i])) return true;
      }
    }
    if (keys) {
      for (let i = 0; i < keys.length; i++) {
        if (downKeys.has(keys[i])) return true;
      }
    }
    return false;
  }

  function consumeJustPressed(codes, keys) {
    let hit = false;
    if (codes) {
      for (let i = 0; i < codes.length; i++) {
        if (justPressedCodes.has(codes[i])) {
          justPressedCodes.delete(codes[i]);
          hit = true;
        }
      }
    }
    if (keys) {
      for (let i = 0; i < keys.length; i++) {
        if (justPressedKeys.has(keys[i])) {
          justPressedKeys.delete(keys[i]);
          hit = true;
        }
      }
    }
    return hit;
  }

  function clearJustPressed() {
    justPressedCodes.clear();
    justPressedKeys.clear();
  }

  function focusCanvas() {
    window.focus();
    const canvas = phaserGame && phaserGame.canvas;
    if (canvas) {
      if (!canvas.hasAttribute('tabindex')) {
        canvas.setAttribute('tabindex', '0');
      }
      canvas.focus({ preventScroll: true });
    }
  }

  function setGame(game) {
    phaserGame = game;
    initInput();
    focusCanvas();
  }

  function randInt(bound) {
    return Math.floor(Math.random() * bound);
  }

  function fitInside(image, maxWidth, maxHeight) {
    if (!image || !image.width || !image.height) return 1;
    const scale = Math.min(maxWidth / image.width, maxHeight / image.height);
    image.setScale(scale);
    return scale;
  }

  function coverRect(image, targetWidth, targetHeight) {
    if (!image || !image.width || !image.height) return 1;
    const scale = Math.max(targetWidth / image.width, targetHeight / image.height);
    image.setScale(scale);
    return scale;
  }

  // Computes the largest centered 16:9 rect inside the viewport for consistent menu layouts.
  function getSafeStage(viewWidth, viewHeight) {
    const w = Math.max(320, Math.round(viewWidth));
    const h = Math.max(240, Math.round(viewHeight));
    const stageW = Math.min(w, h * (16 / 9));
    const stageH = stageW * (9 / 16);
    return {
      viewW: w,
      viewH: h,
      x: (w - stageW) / 2,
      y: (h - stageH) / 2,
      w: stageW,
      h: stageH
    };
  }

  function getBgmVolume() {
    return state.muted ? 0 : 0.22 * state.masterVolume;
  }

  function ensureBgm(scene) {
    if (!scene || !scene.sound) return;
    if (!bgmSound || !bgmSound.manager) {
      bgmSound = scene.sound.add('bgm_music', {
        loop: true,
        volume: getBgmVolume()
      });
    }
    bgmSound.setVolume(getBgmVolume());
    if (!bgmSound.isPlaying && !state.muted) {
      try {
        bgmSound.play();
      } catch (_) {
        // Blocked until first user gesture due to browser autoplay policy.
      }
    }
  }

  function stopBgm() {
    if (bgmSound && bgmSound.isPlaying) {
      bgmSound.stop();
    }
  }

  function playSfx(scene, key, baseVolume) {
    if (!scene || !scene.sound || state.muted) return;
    const volume = Math.min(1, Math.max(0, baseVolume * state.masterVolume));
    if (volume <= 0) return;
    try {
      scene.sound.play(key, { volume });
    } catch (_) {
      // Blocked until audio context is unlocked by user gesture.
    }
  }

  function setMuted(muted) {
    state.muted = Boolean(muted);
    if (phaserGame && phaserGame.sound) {
      phaserGame.sound.mute = state.muted;
    }
    if (bgmSound) {
      bgmSound.setVolume(getBgmVolume());
    }
  }

  return {
    TICK_MS,
    WIN_DELAY_TICKS,
    state,
    setGame,
    focusCanvas,
    isKeyDown,
    consumeJustPressed,
    clearJustPressed,
    randInt,
    fitInside,
    coverRect,
    getSafeStage,
    ensureBgm,
    stopBgm,
    playSfx,
    setMuted
  };
})();
