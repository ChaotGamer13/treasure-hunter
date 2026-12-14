class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#000000');

    const barW = Math.min(360, width * 0.5);
    const barH = 12;
    const barX = width / 2 - barW / 2;
    const barY = height / 2 - barH / 2;

    const progressBg = this.add.graphics();
    progressBg.fillStyle(0x222222, 1);
    progressBg.fillRect(barX, barY, barW, barH);

    const progressFill = this.add.graphics();

    this.load.on('progress', (value) => {
      progressFill.clear();
      progressFill.fillStyle(0xe8c15a, 1);
      progressFill.fillRect(barX + 2, barY + 2, (barW - 4) * value, barH - 4);
    });

    this.load.on('complete', () => {
      progressBg.destroy();
      progressFill.destroy();
    });

    this.load.image('bg_menu', 'assets/images/start_background.jpg');
    this.load.image('bg_sand', 'assets/images/sand_floor.jpg');
    this.load.image('bg_settings', 'assets/images/settings_screen.jpg');

    this.load.image('title_logo', 'assets/images/title_logo.png');
    this.load.image('press_enter', 'assets/images/press_enter.png');
    this.load.image('icon_settings', 'assets/images/settings_icon.png');
    this.load.image('icon_resolution', 'assets/images/resolution_icon.png');

    this.load.image('adv_large', 'assets/images/adventurer_large.png');
    this.load.image('adv_large_sw', 'assets/images/adventurer_large_gray.png');
    this.load.image('grd_large', 'assets/images/guard_large.png');
    this.load.image('grd_large_sw', 'assets/images/guard_large_gray.png');

    this.load.image('adv_small', 'assets/images/adventurer.png');
    this.load.image('grd_small', 'assets/images/guard.png');
    this.load.image('coin', 'assets/images/coin.png');
    this.load.image('wall_burlap', 'assets/images/burlap.jpg');

    this.load.image('chest_1', 'assets/images/chest_empty.png');
    this.load.image('chest_2', 'assets/images/chest_half.png');
    this.load.image('chest_3', 'assets/images/chest_full.png');

    this.load.image('win_adv', 'assets/images/adventurer_win.png');
    this.load.image('win_grd', 'assets/images/guard_win.png');

    this.load.audio('bgm_music', 'assets/sounds/music.mp3');
    this.load.audio('sfx_coin', 'assets/sounds/coins_sound.mp3');
    this.load.audio('sfx_door', 'assets/sounds/tueren_oeffnen.mp3');
    this.load.audio('sfx_win', 'assets/sounds/win_sound.mp3');
  }

  create() {
    // Use LINEAR filtering for high-res backgrounds and UI while keeping NEAREST for pixel-art sprites.
    const smoothKeys = [
      'bg_menu',
      'bg_sand',
      'bg_settings',
      'title_logo',
      'press_enter',
      'icon_settings',
      'icon_resolution',
      'chest_1',
      'chest_2',
      'chest_3',
      'win_adv',
      'win_grd'
    ];

    for (const key of smoothKeys) {
      if (this.textures.exists(key)) {
        this.textures.get(key).setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    GameApp.focusCanvas();
    this.scene.start('WelcomeScene');
  }
}
