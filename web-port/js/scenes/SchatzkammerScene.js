class SchatzkammerScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SchatzkammerScene' });
  }

  create() {
    GameApp.focusCanvas();
    GameApp.clearJustPressed();

    this.playerCount = Math.max(2, Math.min(4, GameApp.state.playerCount));
    this.computeInitialGrid(this.scale.width, this.scale.height);

    this.walls = [];
    this.wallCellSet = new Set();
    this.treasures = [];
    this.adventurers = [];
    this.guards = [];
    this.chestStage = 0;
    this.chestSprite = null;
    this.winBanner = null;

    this.accumulator = 0;
    this.gameEnded = false;
    this.winDelayTicksRemaining = 0;
    this.entryTime = this.time.now;

    this.bgMaskShape = this.make.graphics({ x: 0, y: 0, add: false });
    this.bgSprite = this.add.image(0, 0, 'bg_sand').setDepth(0);
    this.bgSprite.setMask(this.bgMaskShape.createGeometryMask());
    this.updateSandBackground();

    this.createOuterWalls();
    this.placeObstacles();
    this.placeTreasures();
    this.spawnPlayers(this.playerCount);
    this.updateChestSprite();

    this.onResize = (gameSize) => {
      this.handleResize(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResize);
      if (this.bgMaskShape) {
        this.bgMaskShape.destroy();
      }
    });

    GameApp.ensureBgm(this);
  }

  computeInitialGrid(viewWidth, viewHeight) {
    const w = Math.max(320, Math.round(viewWidth));
    const h = Math.max(240, Math.round(viewHeight));

    this.cameras.main.setViewport(0, 0, w, h);

    this.tileSize = Math.max(16, Math.floor(Math.min(h / 30, w / 30)));
    this.gridCols = Math.max(12, Math.floor(w / this.tileSize));
    this.gridRows = Math.max(10, Math.floor(h / this.tileSize));

    this.applyBoardMetrics(w, h);

    const innerArea = (this.gridCols - 2) * (this.gridRows - 2);
    this.treasureCount = Math.max(8, Math.round(innerArea * 0.018));
    this.obstacleCount = Math.max(12, Math.round(innerArea * 0.065));

    this.updatePlayerPhysics();
  }

  applyBoardMetrics(viewWidth, viewHeight) {
    this.boardW = this.gridCols * this.tileSize;
    this.boardH = this.gridRows * this.tileSize;
    this.originX = Math.floor((viewWidth - this.boardW) / 2);
    this.originY = Math.floor((viewHeight - this.boardH) / 2);
  }

  updatePlayerPhysics() {
    this.playerSize = this.tileSize;
    this.playerOffset = Math.max(4, Math.floor(this.playerSize / 2) - 2);
    this.playerSpeed = Math.max(2, Math.floor(this.playerSize / 5));
    this.directionOffset = this.playerSpeed + 1;
  }

  updateSandBackground() {
    this.bgSprite.setPosition(
      this.originX + this.boardW / 2,
      this.originY + this.boardH / 2
    );
    GameApp.coverRect(this.bgSprite, this.boardW, this.boardH);

    this.bgMaskShape.clear();
    this.bgMaskShape.fillStyle(0xffffff);
    this.bgMaskShape.fillRect(this.originX, this.originY, this.boardW, this.boardH);
  }

  handleResize(viewWidth, viewHeight) {
    const w = Math.max(320, Math.round(viewWidth));
    const h = Math.max(240, Math.round(viewHeight));
    this.cameras.main.setViewport(0, 0, w, h);

    const oldTile = this.tileSize;
    const oldOriginX = this.originX;
    const oldOriginY = this.originY;

    this.tileSize = Math.max(12, Math.floor(Math.min(w / this.gridCols, h / this.gridRows)));
    this.applyBoardMetrics(w, h);
    this.updatePlayerPhysics();
    this.updateSandBackground();

    const size = this.tileSize;

    for (const wall of this.walls) {
      wall.x = this.tileCenterX(wall.col);
      wall.y = this.tileCenterY(wall.row);
      wall.size = size;
      wall.sprite.setPosition(wall.x, wall.y);
      GameApp.fitInside(wall.sprite, size, size);
    }

    for (const coin of this.treasures) {
      if (!coin.alive) continue;
      coin.x = this.tileCenterX(coin.col);
      coin.y = this.tileCenterY(coin.row);
      coin.size = size;
      coin.sprite.setPosition(coin.x, coin.y);
      GameApp.fitInside(coin.sprite, size, size);
    }

    const rescalePlayer = (player) => {
      const normX = (player.x - oldOriginX) / oldTile;
      const normY = (player.y - oldOriginY) / oldTile;
      player.x = this.originX + normX * size;
      player.y = this.originY + normY * size;
      player.size = this.playerSize;
      player.sprite.setPosition(player.x, player.y);
      GameApp.fitInside(player.sprite, size, size);
    };

    for (const adv of this.adventurers) {
      if (adv.alive) rescalePlayer(adv);
    }
    for (const guard of this.guards) {
      rescalePlayer(guard);
    }

    if (this.chestSprite) {
      this.chestSprite.setPosition(this.tileCenterX(0), this.tileCenterY(0));
      GameApp.fitInside(this.chestSprite, size, size);
    }

    if (this.winBanner) {
      this.winBanner.setPosition(
        this.originX + this.boardW / 2,
        this.originY + this.boardH / 2
      );
      GameApp.fitInside(this.winBanner, this.boardW * 0.55, this.boardH * 0.28);
    }
  }

  cellKey(col, row) {
    return col + ',' + row;
  }

  tileCenterX(col) {
    return this.originX + col * this.tileSize + this.tileSize / 2;
  }

  tileCenterY(row) {
    return this.originY + row * this.tileSize + this.tileSize / 2;
  }

  addWallTile(col, row) {
    const key = this.cellKey(col, row);
    if (this.wallCellSet.has(key)) return;
    this.wallCellSet.add(key);

    const size = this.tileSize;
    const x = this.tileCenterX(col);
    const y = this.tileCenterY(row);
    const sprite = this.add.image(x, y, 'wall_burlap').setDepth(10);
    GameApp.fitInside(sprite, size, size);
    this.walls.push({ col, row, x, y, size, sprite });
  }

  addTreasureTile(col, row) {
    const size = this.tileSize;
    const x = this.tileCenterX(col);
    const y = this.tileCenterY(row);
    const sprite = this.add.image(x, y, 'coin').setDepth(5);
    GameApp.fitInside(sprite, size, size);
    this.treasures.push({ col, row, x, y, size, sprite, alive: true });
  }

  createOuterWalls() {
    for (let c = 0; c < this.gridCols; c++) {
      this.addWallTile(c, 0);
      this.addWallTile(c, this.gridRows - 1);
    }
    for (let r = 1; r < this.gridRows - 1; r++) {
      this.addWallTile(0, r);
      this.addWallTile(this.gridCols - 1, r);
    }
  }

  getSpawnTiles() {
    return {
      bl: { col: 1, row: this.gridRows - 2 },
      tr: { col: this.gridCols - 2, row: 1 },
      tl: { col: 1, row: 1 },
      br: { col: this.gridCols - 2, row: this.gridRows - 2 }
    };
  }

  placeObstacles() {
    const { randInt } = GameApp;
    const innerCols = this.gridCols - 2;
    const innerRows = this.gridRows - 2;
    const spawns = Object.values(this.getSpawnTiles());

    // Keep spawn corners and their two adjacent cells open so players cannot spawn boxed in.
    const protectedCells = new Set();
    for (const sp of spawns) {
      protectedCells.add(this.cellKey(sp.col, sp.row));
      protectedCells.add(this.cellKey(sp.col + (sp.col === 1 ? 1 : -1), sp.row));
      protectedCells.add(this.cellKey(sp.col, sp.row + (sp.row === 1 ? 1 : -1)));
    }

    let placed = 0;
    let attempts = 0;
    const maxAttempts = this.obstacleCount * 15;

    while (placed < this.obstacleCount && attempts < maxAttempts) {
      attempts++;
      const col = 1 + randInt(innerCols);
      const row = 1 + randInt(innerRows);
      const key = this.cellKey(col, row);
      if (protectedCells.has(key) || this.wallCellSet.has(key)) continue;
      this.addWallTile(col, row);
      placed++;
    }
  }

  // BFS from adventurer 1's spawn so every placed coin is guaranteed reachable.
  getReachableFreeTiles() {
    const start = this.getSpawnTiles().bl;
    const spawnSet = new Set(
      Object.values(this.getSpawnTiles()).map((sp) => this.cellKey(sp.col, sp.row))
    );

    const visited = new Set();
    const queue = [[start.col, start.row]];
    visited.add(this.cellKey(start.col, start.row));

    const reachable = [];
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ];

    let head = 0;
    while (head < queue.length) {
      const [c, r] = queue[head++];
      const key = this.cellKey(c, r);
      if (!spawnSet.has(key)) {
        reachable.push({ col: c, row: r });
      }
      for (let d = 0; d < 4; d++) {
        const nc = c + dirs[d][0];
        const nr = r + dirs[d][1];
        if (nc <= 0 || nc >= this.gridCols - 1 || nr <= 0 || nr >= this.gridRows - 1) {
          continue;
        }
        const nKey = this.cellKey(nc, nr);
        if (visited.has(nKey) || this.wallCellSet.has(nKey)) continue;
        visited.add(nKey);
        queue.push([nc, nr]);
      }
    }

    return reachable;
  }

  placeTreasures() {
    const { randInt } = GameApp;
    const pool = this.getReachableFreeTiles();

    for (let i = pool.length - 1; i > 0; i--) {
      const j = randInt(i + 1);
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }

    const count = Math.min(this.treasureCount, pool.length);
    this.treasureCount = count;
    for (let i = 0; i < count; i++) {
      this.addTreasureTile(pool[i].col, pool[i].row);
    }
  }

  spawnPlayers(count) {
    const sp = this.getSpawnTiles();

    this.createPlayer('adventurer', sp.bl.col, sp.bl.row, {
      up: { codes: ['KeyW'], keys: ['w'] },
      down: { codes: ['KeyS'], keys: ['s'] },
      left: { codes: ['KeyA'], keys: ['a'] },
      right: { codes: ['KeyD'], keys: ['d'] }
    });

    this.createPlayer('guard', sp.tr.col, sp.tr.row, {
      up: { codes: ['ArrowUp'], keys: ['arrowup'] },
      down: { codes: ['ArrowDown'], keys: ['arrowdown'] },
      left: { codes: ['ArrowLeft'], keys: ['arrowleft'] },
      right: { codes: ['ArrowRight'], keys: ['arrowright'] }
    });

    if (count >= 3) {
      this.createPlayer('adventurer', sp.tl.col, sp.tl.row, {
        up: { codes: ['Numpad8', 'Digit8'], keys: ['8'] },
        down: { codes: ['Numpad5', 'Digit5'], keys: ['5'] },
        left: { codes: ['Numpad4', 'Digit4'], keys: ['4'] },
        right: { codes: ['Numpad6', 'Digit6'], keys: ['6'] }
      });
    }

    if (count >= 4) {
      this.createPlayer('guard', sp.br.col, sp.br.row, {
        up: { codes: ['KeyI', 'KeyT'], keys: ['i', 't'] },
        down: { codes: ['KeyK', 'KeyG'], keys: ['k', 'g'] },
        left: { codes: ['KeyJ', 'KeyF'], keys: ['j', 'f'] },
        right: { codes: ['KeyL', 'KeyH'], keys: ['l', 'h'] }
      });
    }
  }

  createPlayer(role, col, row, controls) {
    const size = this.playerSize;
    const x = this.tileCenterX(col);
    const y = this.tileCenterY(row);
    const textureKey = role === 'adventurer' ? 'adv_small' : 'grd_small';

    const sprite = this.add.image(x, y, textureKey)
      .setDepth(role === 'adventurer' ? 20 : 25);
    GameApp.fitInside(sprite, size, size);

    const player = {
      role,
      x,
      y,
      size,
      sprite,
      controls,
      alive: true
    };

    if (role === 'adventurer') {
      this.adventurers.push(player);
    } else {
      this.guards.push(player);
    }
    return player;
  }

  hasWallAtPoint(px, py) {
    const half = this.tileSize / 2;
    for (let i = 0; i < this.walls.length; i++) {
      const w = this.walls[i];
      if (
        px >= w.x - half &&
        px < w.x + half &&
        py >= w.y - half &&
        py < w.y + half
      ) {
        return true;
      }
    }
    return false;
  }

  actorsIntersect(a, b) {
    return (
      Math.abs(a.x - b.x) * 2 < a.size + b.size &&
      Math.abs(a.y - b.y) * 2 < a.size + b.size
    );
  }

  // 3-point leading-edge probes allow sliding smoothly past tile corners without snagging.
  canMoveUp(p) {
    const off = this.playerOffset;
    const dir = this.directionOffset;
    return (
      !this.hasWallAtPoint(p.x, p.y - off - dir) &&
      !this.hasWallAtPoint(p.x + off - dir, p.y - off - dir) &&
      !this.hasWallAtPoint(p.x - off + dir, p.y - off - dir)
    );
  }

  canMoveDown(p) {
    const off = this.playerOffset;
    const dir = this.directionOffset;
    return (
      !this.hasWallAtPoint(p.x, p.y + off + dir) &&
      !this.hasWallAtPoint(p.x + off - dir, p.y + off + dir) &&
      !this.hasWallAtPoint(p.x - off + dir, p.y + off + dir)
    );
  }

  canMoveRight(p) {
    const off = this.playerOffset;
    const dir = this.directionOffset;
    return (
      !this.hasWallAtPoint(p.x + off + dir, p.y) &&
      !this.hasWallAtPoint(p.x + off + dir, p.y - off + dir) &&
      !this.hasWallAtPoint(p.x + off + dir, p.y + off - dir)
    );
  }

  canMoveLeft(p) {
    const off = this.playerOffset;
    const dir = this.directionOffset;
    return (
      !this.hasWallAtPoint(p.x - off - dir, p.y) &&
      !this.hasWallAtPoint(p.x - off - dir, p.y - off + dir) &&
      !this.hasWallAtPoint(p.x - off - dir, p.y + off - dir)
    );
  }

  isControlDown(binding) {
    return GameApp.isKeyDown(binding.codes, binding.keys);
  }

  stepPlayerMovement(p) {
    const speed = this.playerSpeed;
    if (this.isControlDown(p.controls.up) && this.canMoveUp(p)) {
      p.y -= speed;
    }
    if (this.isControlDown(p.controls.left) && this.canMoveLeft(p)) {
      p.x -= speed;
    }
    if (this.isControlDown(p.controls.down) && this.canMoveDown(p)) {
      p.y += speed;
    }
    if (this.isControlDown(p.controls.right) && this.canMoveRight(p)) {
      p.x += speed;
    }

    p.x = Math.max(this.originX, Math.min(this.originX + this.boardW - 1, p.x));
    p.y = Math.max(this.originY, Math.min(this.originY + this.boardH - 1, p.y));
    p.sprite.setPosition(p.x, p.y);
  }

  collectTreasure(adv) {
    for (let i = 0; i < this.treasures.length; i++) {
      const coin = this.treasures[i];
      if (!coin.alive) continue;
      if (this.actorsIntersect(adv, coin)) {
        coin.alive = false;
        coin.sprite.destroy();
        GameApp.playSfx(this, 'sfx_coin', 0.45);
        break;
      }
    }
    this.treasures = this.treasures.filter((t) => t.alive);
  }

  catchAdventurer(guard) {
    for (let i = 0; i < this.adventurers.length; i++) {
      const adv = this.adventurers[i];
      if (!adv.alive) continue;
      if (this.actorsIntersect(guard, adv)) {
        adv.alive = false;
        adv.sprite.destroy();
        break;
      }
    }
    this.adventurers = this.adventurers.filter((a) => a.alive);
  }

  updateChestSprite() {
    const remaining = this.treasures.length;
    const size = this.tileSize;

    let desiredStage = this.chestStage;
    if (remaining <= this.treasureCount && desiredStage < 1) {
      desiredStage = 1;
    }
    if (remaining <= Math.floor(this.treasureCount / 2) && desiredStage < 2) {
      desiredStage = 2;
    }
    if (remaining <= 2 && desiredStage < 3) {
      desiredStage = 3;
    }

    if (desiredStage !== this.chestStage && desiredStage > 0) {
      this.chestStage = desiredStage;
      const textureKey = 'chest_' + desiredStage;
      if (!this.chestSprite) {
        this.chestSprite = this.add.image(this.tileCenterX(0), this.tileCenterY(0), textureKey)
          .setDepth(30);
      } else {
        this.chestSprite.setTexture(textureKey);
      }
      GameApp.fitInside(this.chestSprite, size, size);
    }
  }

  checkWinCondition() {
    if (this.treasures.length === 0) {
      this.triggerWin('adventurer');
      return;
    }
    if (this.adventurers.length === 0) {
      this.triggerWin('guard');
    }
  }

  triggerWin(winner) {
    this.gameEnded = true;
    this.winDelayTicksRemaining = GameApp.WIN_DELAY_TICKS;

    const textureKey = winner === 'adventurer' ? 'win_adv' : 'win_grd';

    this.winBanner = this.add.image(
      this.originX + this.boardW / 2,
      this.originY + this.boardH / 2,
      textureKey
    ).setDepth(100);
    GameApp.fitInside(this.winBanner, this.boardW * 0.55, this.boardH * 0.28);

    GameApp.playSfx(this, 'sfx_win', 0.65);
  }

  stepTick() {
    if (this.gameEnded) {
      this.winDelayTicksRemaining -= 1;
      if (this.winDelayTicksRemaining <= 0) {
        this.scene.start('StartScene');
      }
      return;
    }

    for (let i = 0; i < this.adventurers.length; i++) {
      const adv = this.adventurers[i];
      if (!adv.alive) continue;
      this.stepPlayerMovement(adv);
      this.collectTreasure(adv);
    }

    for (let i = 0; i < this.guards.length; i++) {
      const guard = this.guards[i];
      this.stepPlayerMovement(guard);
      this.catchAdventurer(guard);
    }

    this.updateChestSprite();
    this.checkWinCondition();
  }

  update(_time, delta) {
    if (this.time.now - this.entryTime >= 160 && GameApp.consumeJustPressed(['Escape'], ['escape'])) {
      this.scene.start('StartScene');
      return;
    }

    // Fixed-timestep accumulator keeps movement speed consistent across refresh rates.
    this.accumulator += Math.min(delta, 100);

    while (this.accumulator >= GameApp.TICK_MS) {
      this.accumulator -= GameApp.TICK_MS;
      this.stepTick();
      if (!this.scene.isActive('SchatzkammerScene')) {
        return;
      }
    }
  }
}
