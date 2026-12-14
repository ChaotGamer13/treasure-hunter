class StartScene extends Phaser.Scene {
  constructor() {
    super({ key: 'StartScene' });
  }

  create() {
    const { state } = GameApp;
    if (state.playerCount < 2 || state.playerCount > 4) {
      state.playerCount = 2;
    }

    GameApp.focusCanvas();
    GameApp.clearJustPressed();
    GameApp.ensureBgm(this);

    this.bg = this.add.image(0, 0, 'bg_menu');
    this.titleLogo = this.add.image(0, 0, 'title_logo');

    this.startBtn = this.add.image(0, 0, 'press_enter')
      .setInteractive({ useHandCursor: true });
    this.startBtn.on('pointerdown', () => this.startGame());

    this.settingsBtn = this.add.image(0, 0, 'icon_settings')
      .setInteractive({ useHandCursor: true });
    this.settingsBtn.on('pointerdown', () => this.openSettings());

    // Minimum 2 players (1 adventurer + 1 guard); slots 3 and 4 add a second adventurer and guard.
    const slotDefs = [
      { minPlayers: 1, selectCount: 2, xRatio: 0.25, activeKey: 'adv_large', inactiveKey: 'adv_large_sw' },
      { minPlayers: 2, selectCount: 2, xRatio: 0.4167, activeKey: 'grd_large', inactiveKey: 'grd_large_sw' },
      { minPlayers: 3, selectCount: 3, xRatio: 0.5833, activeKey: 'adv_large', inactiveKey: 'adv_large_sw' },
      { minPlayers: 4, selectCount: 4, xRatio: 0.75, activeKey: 'grd_large', inactiveKey: 'grd_large_sw' }
    ];

    this.playerSlots = slotDefs.map((def) => {
      const sprite = this.add.image(0, 0, def.inactiveKey)
        .setInteractive({ useHandCursor: true });
      sprite.on('pointerdown', () => this.setPlayerCount(def.selectCount));
      return { ...def, sprite };
    });

    this.portraitSize = 80;
    this.layout(this.scale.width, this.scale.height);

    this.onResize = (gameSize) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResize);
    });

    this.input.once('pointerdown', () => GameApp.ensureBgm(this));
    this.input.keyboard.once('keydown', () => GameApp.ensureBgm(this));

    this.entryTime = this.time.now;
  }

  layout(width, height) {
    const { viewW, viewH, x, y, w, h } = GameApp.getSafeStage(width, height);

    this.cameras.main.setViewport(0, 0, viewW, viewH);

    this.bg.setPosition(viewW / 2, viewH / 2);
    GameApp.coverRect(this.bg, viewW, viewH);

    this.titleLogo.setPosition(viewW / 2, y + h * 0.44);
    GameApp.fitInside(this.titleLogo, w * 0.84, h * 0.14);

    this.startBtn.setPosition(viewW / 2, y + h * 0.88);
    GameApp.fitInside(this.startBtn, w * 0.64, h * 0.08);

    const setSize = Math.round(h * 0.11);
    this.settingsBtn.setPosition(x + w * 0.065, y + h * 0.11);
    GameApp.fitInside(this.settingsBtn, setSize, setSize);

    this.portraitSize = Math.round(h * 0.155);
    const portraitY = y + h * 0.69;

    for (const slot of this.playerSlots) {
      slot.sprite.setPosition(x + w * slot.xRatio, portraitY);
    }
    this.refreshPortraits();
  }

  setPlayerCount(count) {
    const clamped = Math.max(2, Math.min(4, count));
    if (GameApp.state.playerCount === clamped) return;
    GameApp.state.playerCount = clamped;
    this.refreshPortraits();
  }

  refreshPortraits() {
    const count = GameApp.state.playerCount;
    for (const slot of this.playerSlots) {
      const isActive = count >= slot.minPlayers;
      slot.sprite.setTexture(isActive ? slot.activeKey : slot.inactiveKey);
      GameApp.fitInside(slot.sprite, this.portraitSize, this.portraitSize);
    }
  }

  update() {
    if (this.time.now - this.entryTime < 160) return;

    if (GameApp.consumeJustPressed(['Digit2', 'Numpad2'], ['2'])) {
      this.setPlayerCount(2);
    } else if (GameApp.consumeJustPressed(['Digit3', 'Numpad3'], ['3'])) {
      this.setPlayerCount(3);
    } else if (GameApp.consumeJustPressed(['Digit4', 'Numpad4'], ['4'])) {
      this.setPlayerCount(4);
    }

    if (GameApp.consumeJustPressed(['Escape'], ['escape'])) {
      this.openSettings();
      return;
    }

    if (GameApp.consumeJustPressed(['Enter', 'NumpadEnter'], ['enter'])) {
      this.startGame();
    }
  }

  openSettings() {
    this.scene.start('SettingsScene');
  }

  startGame() {
    GameApp.playSfx(this, 'sfx_door', 0.45);
    this.scene.start('SchatzkammerScene');
  }
}
