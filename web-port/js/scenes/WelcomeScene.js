class WelcomeScene extends Phaser.Scene {
  constructor() {
    super({ key: 'WelcomeScene' });
  }

  create() {
    GameApp.focusCanvas();
    GameApp.clearJustPressed();

    this.bg = this.add.image(0, 0, 'bg_menu');
    this.titleLogo = this.add.image(0, 0, 'title_logo');

    this.startBtn = this.add.image(0, 0, 'press_enter')
      .setInteractive({ useHandCursor: true });
    this.startBtn.on('pointerdown', () => this.goToStart());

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

    this.bg.setPosition(viewW / 2, viewH / 2);
    GameApp.coverRect(this.bg, viewW, viewH);

    this.titleLogo.setPosition(viewW / 2, y + h * 0.48);
    GameApp.fitInside(this.titleLogo, w * 0.84, h * 0.14);

    this.startBtn.setPosition(viewW / 2, y + h * 0.875);
    GameApp.fitInside(this.startBtn, w * 0.64, h * 0.08);

    const iconSize = Math.round(h * 0.085);
    const resX = x + w * 0.88;
    this.resIcon.setPosition(resX, y + h * 0.085);
    GameApp.fitInside(this.resIcon, iconSize, iconSize);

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

    if (GameApp.consumeJustPressed(['Enter', 'NumpadEnter'], ['enter'])) {
      this.goToStart();
    }
  }

  goToStart() {
    GameApp.stopBgm();
    this.scene.start('StartScene');
  }
}
