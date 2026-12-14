(function () {
  const phaserConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#000000',
    render: {
      pixelArt: true,
      antialias: false,
      roundPixels: true
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: '100%',
      height: '100%'
    },
    audio: {
      disableWebAudio: false
    },
    scene: [
      BootScene,
      WelcomeScene,
      StartScene,
      SettingsScene,
      SchatzkammerScene
    ]
  };

  const game = new Phaser.Game(phaserConfig);
  GameApp.setGame(game);

  game.events.once('ready', () => {
    GameApp.focusCanvas();
  });

  window.addEventListener('pointerdown', () => {
    GameApp.focusCanvas();
  });

  window.addEventListener('load', () => {
    GameApp.focusCanvas();
  });
})();
