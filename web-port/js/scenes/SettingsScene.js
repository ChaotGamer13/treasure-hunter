class SettingsScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SettingsScene' });
  }

  create() {
    GameApp.focusCanvas();
    GameApp.clearJustPressed();

    this.bgBackdrop = this.add.image(0, 0, 'bg_menu');
    this.bg = this.add.image(0, 0, 'bg_settings');

    this.backBtn = this.add.image(0, 0, 'icon_settings')
      .setInteractive({ useHandCursor: true });
    this.backBtn.on('pointerdown', () => this.returnToStart());

    this.resIcon = this.add.image(0, 0, 'icon_resolution')
      .setInteractive({ useHandCursor: true });
    this.resIcon.on('pointerdown', () => {
      if (this.scale.isFullscreen) {
        this.scale.stopFullscreen();
      } else {
        this.scale.startFullscreen();
      }
    });

    this.resText = this.add.text(0, 0, '', {
      fontFamily: 'Arial, "Segoe UI", sans-serif',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#000000'
    }).setOrigin(0.5);

    this.layout(this.scale.width, this.scale.height);

    this.onResize = (gameSize) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResize);
    });

    this.entryTime = this.time.now;
  }

  layout(width, height) {
    const { viewW, viewH, x, y, w, h } = GameApp.getSafeStage(width, height);

    this.cameras.main.setViewport(0, 0, viewW, viewH);

    this.bgBackdrop.setPosition(viewW / 2, viewH / 2);
    GameApp.coverRect(this.bgBackdrop, viewW, viewH);

    this.bg.setPosition(viewW / 2, viewH / 2);
    GameApp.fitInside(this.bg, viewW, viewH);

    const setSize = Math.round(h * 0.11);
    this.backBtn.setPosition(x + w * 0.065, y + h * 0.11);
    GameApp.fitInside(this.backBtn, setSize, setSize);

    const resSize = Math.round(h * 0.085);
    const resX = x + w * 0.88;
    this.resIcon.setPosition(resX, y + h * 0.085);
    GameApp.fitInside(this.resIcon, resSize, resSize);

    const fontSize = Math.max(13, Math.round(h * 0.032));
    this.resText
      .setText('Spielauflösung ' + viewW + ' x ' + viewH)
      .setFontSize(fontSize)
      .setStroke('#000000', Math.max(2, Math.round(fontSize / 5)))
      .setPosition(resX, y + h * 0.165);

    const maxRight = viewW - Math.round(w * 0.02);
    if (this.resText.x + this.resText.width / 2 > maxRight) {
      this.resText.x = maxRight - this.resText.width / 2;
    }
  }

  update() {
    if (this.time.now - this.entryTime < 160) return;

    if (GameApp.consumeJustPressed(['Escape'], ['escape'])) {
      this.returnToStart();
    }
  }

  returnToStart() {
    this.scene.start('StartScene');
  }
}
