/* CroCkY Core Game Engine v2.0 — Deterministic Grid Physics + Rich Canvas 2D Renderer */
(function (global) {
  'use strict';

  const COLS = 16;
  const ROWS = 18;
  const TICK_INTERVAL = 0.135; // physics tick in seconds
  const COMBO_WINDOW = 1.8; // seconds to keep a gem chain alive
  const DIFFICULTY = {
    relaxed: { timeMult: 1.35, lives: 5, labelAr: 'استرخاء', labelEn: 'Relaxed' },
    normal: { timeMult: 1.0, lives: 3, labelAr: 'عادي', labelEn: 'Normal' },
    classic: { timeMult: 0.85, lives: 2, labelAr: 'كلاسيكي', labelEn: 'Classic' }
  };

  const T = {
    EMPTY: '.',
    DIRT: '#',
    STEEL: 'W',
    BRICK: 'B',
    ROCK: 'O',
    GEM: 'D',
    DUCK: 'U',
    EXIT: 'E',
    MAGIC: 'M',
    TNT: 'T',
    FIREFLY: 'F',
    GEMFLY: 'G',
    AMOEBA: 'A',
    KEY: 'K',
    LOCK: 'L',
    CRUMBLE: 'C',
    PORTAL1: '1',
    PORTAL2: '2',
    SHIELD: 'H',
    CLOCK: '+'
  };

  const DIRS = [
    { dx: 0, dy: -1 }, // 0: up
    { dx: 1, dy: 0 },  // 1: right
    { dx: 0, dy: 1 },  // 2: down
    { dx: -1, dy: 0 }  // 3: left
  ];

  function isRounded(t) {
    return t === T.ROCK || t === T.GEM || t === T.BRICK || t === T.TNT;
  }

  function isFallable(t) {
    return t === T.ROCK || t === T.GEM || t === T.TNT;
  }

  class CroCkYGame {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.callbacks = callbacks || {};
      this.audio = global.crockyAudio;

      this.crocky = new global.CroCkYAnimator();
      this.crocky.onSound = (name) => {
        if (!this.audio) return;
        if (name === 'sneeze') this.audio.playIdleSneeze();
        else if (name === 'flySnap') this.audio.playIdleFlySnap();
      };

      this.levelIndex = 0;
      this.level = null;
      this.biome = null;

      this.grid = [];
      this.falling = [];
      this.enemies = []; // {x,y,type,dir,moved}
      this.crumbleArmed = [];
      this.explosions = []; // {x,y,timer,maxTimer,toGem}
      this.particles = [];
      this.popups = [];

      this.px = 1;
      this.py = 1;
      this.drawPx = 1;
      this.drawPy = 1;

      this.gems = 0;
      this.quota = 8;
      this.ducks = 0;
      this.score = 0;
      this.lives = 3;
      this.timeLeft = 120;
      this.hasKey = false;
      this.exitOpen = false;
      this.magicActive = true;
      this.magicTimer = 18;
      this.portalCooldown = 0;
      this.difficulty = 'normal';
      this.combo = 0;
      this.comboTimer = 0;
      this.maxCombo = 0;
      this.shield = false;
      this.invulnTimer = 0;
      this.deaths = 0;
      this.stars = 0;

      this.running = false;
      this.paused = false;
      this.gameState = 'idle'; // idle | playing | win | dead | gameover
      this.stateDelay = 0;

      this.tickAcc = 0;
      this.amoebaTick = 0;
      this.timeAcc = 0;
      this.lastFrame = 0;
      this.animTime = 0;
      this.rafId = null;

      this.shakeMag = 0;
      this.inputDir = null; // {dx,dy}
      this.chompHeld = false;
      this.lastDir = { dx: 1, dy: 0 };
      this.moveCooldown = 0;
      this.secondTick = 0;

      // Layout metrics
      this.tileSize = 24;
      this.originX = 0;
      this.originY = 0;
      this.dirtNoise = this._generateDirtNoise();

      this.resize();
    }

    _generateDirtNoise() {
      const arr = [];
      for (let y = 0; y < ROWS; y++) {
        const row = [];
        for (let x = 0; x < COLS; x++) {
          row.push({
            s1: ((x * 73 + y * 137) % 97) / 97,
            s2: ((x * 193 + y * 43) % 89) / 89,
            s3: ((x * 29 + y * 211) % 79) / 79
          });
        }
        arr.push(row);
      }
      return arr;
    }

    resize() {
      const rect = this.canvas.parentElement
        ? this.canvas.parentElement.getBoundingClientRect()
        : { width: window.innerWidth, height: window.innerHeight };
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(200, Math.floor(rect.width));
      const h = Math.max(200, Math.floor(rect.height));
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
      this.canvas.style.width = w + 'px';
      this.canvas.style.height = h + 'px';
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      this.viewW = w;
      this.viewH = h;
      const pad = 6;
      this.tileSize = Math.floor(Math.min((w - pad * 2) / COLS, (h - pad * 2) / ROWS));
      this.tileSize = Math.max(12, this.tileSize);
      const boardW = this.tileSize * COLS;
      const boardH = this.tileSize * ROWS;
      this.originX = Math.floor((w - boardW) / 2);
      this.originY = Math.floor((h - boardH) / 2);
    }

    setDifficulty(mode) {
      this.difficulty = DIFFICULTY[mode] ? mode : 'normal';
    }

    getDifficultyInfo() {
      return DIFFICULTY[this.difficulty] || DIFFICULTY.normal;
    }

    loadLevel(index, keepLives = false) {
      const levels = global.CROCKY_LEVELS;
      const idx = Math.max(0, Math.min(levels.length - 1, index));
      this.levelIndex = idx;
      this.level = levels[idx];
      this.biome = global.CROCKY_BIOMES[this.level.biome] || global.CROCKY_BIOMES.bayou;
      const diff = this.getDifficultyInfo();

      this.grid = [];
      this.falling = [];
      this.enemies = [];
      this.crumbleArmed = [];
      this.explosions = [];
      this.particles = [];
      this.popups = [];

      this.gems = 0;
      this.quota = this.level.quota;
      this.ducks = 0;
      if (!keepLives) {
        this.lives = diff.lives;
        this.score = 0;
        this.deaths = 0;
      }
      this.timeLeft = Math.round(this.level.time * diff.timeMult);
      this.hasKey = false;
      this.exitOpen = false;
      this.magicActive = true;
      this.magicTimer = 25;
      this.portalCooldown = 0;
      this.combo = 0;
      this.comboTimer = 0;
      this.maxCombo = 0;
      this.shield = false;
      this.invulnTimer = 0;
      this.stars = 0;
      this.shakeMag = 0;
      this.tickAcc = 0;
      this.amoebaTick = 0;
      this.moveCooldown = 0;
      this.secondTick = 0;
      this.inputDir = null;
      this.chompHeld = false;

      for (let y = 0; y < ROWS; y++) {
        const row = [];
        const fRow = [];
        const cRow = [];
        const line = this.level.map[y];
        for (let x = 0; x < COLS; x++) {
          const ch = line[x] || T.STEEL;
          fRow.push(false);
          cRow.push(false);
          if (ch === 'P') {
            this.px = x;
            this.py = y;
            this.drawPx = x;
            this.drawPy = y;
            row.push(T.EMPTY);
          } else if (ch === T.FIREFLY || ch === T.GEMFLY) {
            this.enemies.push({
              x,
              y,
              type: ch,
              dir: ch === T.FIREFLY ? 3 : 1,
              moved: false
            });
            row.push(ch);
          } else {
            row.push(ch);
          }
        }
        this.grid.push(row);
        this.falling.push(fRow);
        this.crumbleArmed.push(cRow);
      }

      this.crocky.setState('idle', 0, 1);
      this.gameState = 'playing';
      this.paused = false;
      this.running = true;
      this._emitHUD();
      this.startLoop();
    }

    restartLevel() {
      this.loadLevel(this.levelIndex, false);
    }

    startLoop() {
      if (this.rafId !== null) return;
      this.lastFrame = performance.now();
      const step = (now) => {
        const rawDt = (now - this.lastFrame) / 1000;
        this.lastFrame = now;
        const dt = Math.min(rawDt, 0.05);
        this.update(dt);
        this.render();
        this.rafId = requestAnimationFrame(step);
      };
      this.rafId = requestAnimationFrame(step);
    }

    stopLoop() {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    setPaused(val) {
      this.paused = val;
      if (!val) {
        this.lastFrame = performance.now();
      }
    }

    setInputDir(dx, dy) {
      if (dx === 0 && dy === 0) {
        this.inputDir = null;
      } else {
        this.inputDir = { dx, dy };
        this.lastDir = { dx, dy };
        // Respond immediately when pressing a direction
        if (this.gameState === 'playing' && !this.paused && this.moveCooldown <= 0) {
          this._tryPlayerAction(dx, dy, this.chompHeld);
          this.moveCooldown = 0.145;
        }
      }
    }

    setChompHeld(held) {
      this.chompHeld = held;
      if (held && this.gameState === 'playing' && !this.paused) {
        // Immediate snap in lastDir on tap!
        this._tryPlayerAction(this.lastDir.dx, this.lastDir.dy, true);
      }
    }

    triggerChompDirection(dx, dy) {
      if (this.gameState !== 'playing' || this.paused) return;
      this.lastDir = { dx, dy };
      this._tryPlayerAction(dx, dy, true);
    }

    _inBounds(x, y) {
      return x >= 0 && x < COLS && y >= 0 && y < ROWS;
    }

    _cell(x, y) {
      if (!this._inBounds(x, y)) return T.STEEL;
      return this.grid[y][x];
    }

    _setCell(x, y, val) {
      if (!this._inBounds(x, y)) return;
      this.grid[y][x] = val;
      if (!isFallable(val)) {
        this.falling[y][x] = false;
      }
    }

    _spawnParticles(gx, gy, color, count = 8, speed = 1.6) {
      const cx = this.originX + (gx + 0.5) * this.tileSize;
      const cy = this.originY + (gy + 0.5) * this.tileSize;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (0.4 + Math.random() * 0.9) * speed * this.tileSize;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - this.tileSize * 0.5,
          life: 0.3 + Math.random() * 0.25,
          maxLife: 0.55,
          size: Math.max(2, this.tileSize * (0.08 + Math.random() * 0.1)),
          color
        });
      }
    }

    _spawnPopup(gx, gy, text, color = '#FFD54F') {
      this.popups.push({
        x: this.originX + (gx + 0.5) * this.tileSize,
        y: this.originY + (gy + 0.3) * this.tileSize,
        text,
        color,
        life: 0.85,
        maxLife: 0.85
      });
    }

    _triggerExplosion(cx, cy, toGem = false) {
      if (this.audio) this.audio.playExplosion();
      this.shakeMag = Math.max(this.shakeMag, toGem ? 6 : 10);
      if (toGem) {
        this._spawnPopup(cx, cy, '+GEM BLAST!', '#80D8FF');
      } else {
        this._spawnPopup(cx, cy, 'BOOM!', '#FFAB40');
      }

      const chainTnt = [];
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const x = cx + dx;
          const y = cy + dy;
          if (!this._inBounds(x, y)) continue;
          const t = this.grid[y][x];
          if (t === T.STEEL || t === T.EXIT) continue;

          if (x === this.px && y === this.py && this.gameState === 'playing') {
            this._killPlayer();
          }

          if (t === T.TNT && (x !== cx || y !== cy)) {
            chainTnt.push({ x, y });
          }

          // Remove any enemy caught in blast
          this.enemies = this.enemies.filter((e) => !(e.x === x && e.y === y));

          if (toGem) {
            this._setCell(x, y, T.GEM);
          } else {
            this._setCell(x, y, T.EMPTY);
          }

          this.explosions.push({
            x,
            y,
            timer: 0.42,
            maxTimer: 0.42,
            toGem
          });
        }
      }

      this._spawnParticles(cx, cy, toGem ? this.biome.gem1 : '#FF9800', 18, 2.5);
      chainTnt.forEach((p) => {
        this._setCell(p.x, p.y, T.EMPTY);
        this._triggerExplosion(p.x, p.y, false);
      });
    }

    _comboMultiplier() {
      return Math.min(4, 1 + Math.floor(this.combo / 3));
    }

    _collectGem(x, y) {
      this._setCell(x, y, T.EMPTY);
      this.gems += 1;
      this.combo = this.comboTimer > 0 ? this.combo + 1 : 1;
      this.comboTimer = COMBO_WINDOW;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      const mult = this._comboMultiplier();
      const pts = 50 * mult;
      this.score += pts;
      this._spawnParticles(x, y, this.biome.gem1, 10 + Math.min(10, this.combo), 1.8);
      this._spawnPopup(x, y, mult > 1 ? `+${pts} ×${mult}` : `+${pts}`, mult > 1 ? '#FFD533' : this.biome.gem1);
      if (this.audio) {
        this.audio.playGem();
        if (this.combo >= 3 && this.combo % 3 === 0) this.audio.playCombo(this.combo);
      }
      if (this.callbacks.onEvent) this.callbacks.onEvent({ type: 'gem', combo: this.combo, score: this.score });
      this.crocky.setState('happy', 0.42);
      if (!this.exitOpen && this.gems >= this.quota) {
        this.exitOpen = true;
        if (this.audio) this.audio.playExitOpen();
        this._spawnPopup(this.px, this.py, 'EXIT OPEN!', '#7AD83E');
      }
      this._emitHUD();
    }

    _collectShield(x, y) {
      this._setCell(x, y, T.EMPTY);
      this.shield = true;
      this.score += 120;
      this._spawnParticles(x, y, '#40C4FF', 14, 2.0);
      this._spawnPopup(x, y, 'SHIELD! +120', '#40C4FF');
      if (this.audio) this.audio.playShield();
      this.crocky.setState('happy', 0.5);
      if (this.callbacks.onEvent) this.callbacks.onEvent({ type: 'shield' });
      this._emitHUD();
    }

    _collectClock(x, y) {
      this._setCell(x, y, T.EMPTY);
      const bonus = 15;
      this.timeLeft = Math.min(999, this.timeLeft + bonus);
      this.score += 80;
      this._spawnParticles(x, y, '#FFD54F', 14, 2.0);
      this._spawnPopup(x, y, `+${bonus}s`, '#FFD54F');
      if (this.audio) this.audio.playClock();
      this.crocky.setState('happy', 0.5);
      this._emitHUD();
    }

    _collectDuck(x, y) {
      this._setCell(x, y, T.EMPTY);
      this.ducks = Math.min(3, this.ducks + 1);
      this.score += 250;
      this._spawnParticles(x, y, '#FFD533', 14, 2.1);
      this._spawnPopup(x, y, 'QUACK! +250', '#FFD533');
      if (this.audio) this.audio.playDuck();
      this.crocky.setState('happy', 0.55);
      this._emitHUD();
    }

    _collectKey(x, y) {
      this._setCell(x, y, T.EMPTY);
      this.hasKey = true;
      this.score += 150;
      this._spawnParticles(x, y, '#FFD54F', 14, 2.0);
      this._spawnPopup(x, y, 'KEY!', '#FFD54F');
      if (this.audio) this.audio.playKey();
      this.crocky.setState('happy', 0.5);
      // Automatically pop open all locked vault gates!
      for (let ry = 0; ry < ROWS; ry++) {
        for (let rx = 0; rx < COLS; rx++) {
          if (this.grid[ry][rx] === T.LOCK) {
            this._setCell(rx, ry, T.EMPTY);
            this._spawnParticles(rx, ry, '#FFD54F', 10, 1.5);
          }
        }
      }
      this._emitHUD();
    }

    _tryPlayerAction(dx, dy, snapOnly) {
      if (this.gameState !== 'playing' || this.paused) return false;
      const nx = this.px + dx;
      const ny = this.py + dy;
      if (dx !== 0) this.crocky.facing = dx > 0 ? 1 : -1;

      const target = this._cell(nx, ny);

      // Chomp-in-place (snap) ability!
      if (snapOnly) {
        if (target === T.DIRT) {
          this._setCell(nx, ny, T.EMPTY);
          this._spawnParticles(nx, ny, this.biome.dirtSpeck, 8, 1.4);
          this.crocky.setState('chomp', 0.28, dx || null);
          if (this.audio) this.audio.playChomp();
          return true;
        }
        if (target === T.GEM) {
          this.crocky.setState('chomp', 0.3, dx || null);
          this._collectGem(nx, ny);
          return true;
        }
        if (target === T.DUCK) {
          this.crocky.setState('chomp', 0.32, dx || null);
          this._collectDuck(nx, ny);
          return true;
        }
        if (target === T.KEY) {
          this.crocky.setState('chomp', 0.32, dx || null);
          this._collectKey(nx, ny);
          return true;
        }
        if (target === T.SHIELD) {
          this.crocky.setState('chomp', 0.32, dx || null);
          this._collectShield(nx, ny);
          return true;
        }
        if (target === T.CLOCK) {
          this.crocky.setState('chomp', 0.32, dx || null);
          this._collectClock(nx, ny);
          return true;
        }
        this.crocky.setState('chomp', 0.22, dx || null);
        if (this.audio) this.audio.playChomp();
        return false;
      }

      // Check portal teleport
      if ((target === T.PORTAL1 || target === T.PORTAL2) && this.portalCooldown <= 0) {
        const destType = target === T.PORTAL1 ? T.PORTAL2 : T.PORTAL1;
        let dest = null;
        for (let y = 0; y < ROWS; y++) {
          for (let x = 0; x < COLS; x++) {
            if (this.grid[y][x] === destType) {
              dest = { x, y };
              break;
            }
          }
          if (dest) break;
        }
        if (dest) {
          this._spawnParticles(this.px, this.py, '#40C4FF', 12, 2.0);
          this.px = dest.x;
          this.py = dest.y;
          this.drawPx = dest.x;
          this.drawPy = dest.y;
          this.portalCooldown = 0.7;
          this._spawnParticles(this.px, this.py, '#40C4FF', 14, 2.2);
          this._spawnPopup(this.px, this.py, 'ZIP!', '#40C4FF');
          if (this.audio) this.audio.playPortal();
          this.crocky.setState('happy', 0.35);
          return true;
        }
      }

      // Exit door check
      if (target === T.EXIT) {
        if (this.exitOpen) {
          this._winLevel();
          return true;
        }
        this.crocky.setState('panic', 0.25);
        return false;
      }

      // Walkable / Collectible
      if (
        target === T.EMPTY || target === T.CRUMBLE || target === T.DIRT ||
        target === T.GEM || target === T.DUCK || target === T.KEY ||
        target === T.SHIELD || target === T.CLOCK
      ) {
        const prevX = this.px;
        const prevY = this.py;

        // If stepping off an armed crumble tile, collapse it!
        if (this.crumbleArmed[prevY][prevX] && this._cell(prevX, prevY) === T.CRUMBLE) {
          this._setCell(prevX, prevY, T.EMPTY);
          this.crumbleArmed[prevY][prevX] = false;
          this._spawnParticles(prevX, prevY, this.biome.brick1, 7, 1.3);
        }

        if (target === T.DIRT) {
          this._setCell(nx, ny, T.EMPTY);
          this._spawnParticles(nx, ny, this.biome.dirtSpeck, 8, 1.4);
          this.crocky.setState('dig', 0.22, dx || null);
          if (this.audio) this.audio.playDig();
        } else if (target === T.GEM) {
          this._collectGem(nx, ny);
        } else if (target === T.DUCK) {
          this._collectDuck(nx, ny);
        } else if (target === T.KEY) {
          this._collectKey(nx, ny);
        } else if (target === T.SHIELD) {
          this._collectShield(nx, ny);
        } else if (target === T.CLOCK) {
          this._collectClock(nx, ny);
        } else if (target === T.CRUMBLE) {
          this.crumbleArmed[ny][nx] = true;
          this.crocky.setState('walk', 0.2, dx || null);
          if (this.audio) this.audio.playStep();
        } else {
          this.crocky.setState('walk', 0.2, dx || null);
          if (this.audio) this.audio.playStep();
        }

        this.px = nx;
        this.py = ny;
        return true;
      }

      // Push boulder or TNT horizontally!
      if ((target === T.ROCK || target === T.TNT) && dy === 0) {
        const bx = nx + dx;
        if (this._cell(bx, ny) === T.EMPTY) {
          this._setCell(bx, ny, target);
          this._setCell(nx, ny, T.EMPTY);
          this.px = nx;
          this.py = ny;
          this.crocky.setState('push', 0.26, dx);
          this._spawnParticles(bx, ny, '#BDBDBD', 5, 1.0);
          if (this.audio) this.audio.playPush();
          return true;
        }
      }

      // Bumping into enemy kills CroCkY
      if (target === T.FIREFLY || target === T.GEMFLY) {
        this._triggerExplosion(nx, ny, target === T.GEMFLY);
        return true;
      }

      return false;
    }

    _killPlayer() {
      if (this.gameState !== 'playing' || this.invulnTimer > 0) return;

      if (this.shield) {
        this.shield = false;
        this.invulnTimer = 1.4;
        this.combo = 0;
        this.comboTimer = 0;
        this.crocky.setState('panic', 0.8);
        this.shakeMag = 8;
        this._spawnParticles(this.px, this.py, '#40C4FF', 18, 2.2);
        this._spawnPopup(this.px, this.py, 'SHIELD SAVED!', '#40C4FF');
        if (this.audio) this.audio.playShieldBreak();
        this._emitHUD();
        return;
      }

      this.deaths += 1;
      this.combo = 0;
      this.comboTimer = 0;
      this.lives -= 1;
      this.crocky.setState('stunned', 1.4);
      this.shakeMag = 12;
      if (this.audio) this.audio.playHurt();
      if (this.callbacks.onEvent) this.callbacks.onEvent({ type: 'death' });
      if (this.lives <= 0) {
        this.gameState = 'gameover';
        this.stateDelay = 1.3;
        if (this.audio) this.audio.playLose();
      } else {
        this.gameState = 'dead';
        this.stateDelay = 1.35;
      }
      this._emitHUD();
    }

    _calculateStars() {
      const timeRatio = this.timeLeft / Math.max(1, Math.round(this.level.time * this.getDifficultyInfo().timeMult));
      let stars = 1;
      if (this.ducks >= 3 || timeRatio >= 0.4) stars = 2;
      if (this.ducks >= 3 && timeRatio >= 0.3) stars = 3;
      return stars;
    }

    _winLevel() {
      if (this.gameState !== 'playing') return;
      this.gameState = 'win';
      const timeBonus = Math.floor(this.timeLeft * 10);
      this.score += timeBonus + 500;
      this.stars = this._calculateStars();
      this.crocky.setState('celebrate', 5.0);
      if (this.audio) this.audio.playWin();
      this._spawnPopup(this.px, this.py, 'VICTORY!', '#FFD533');
      this._spawnParticles(this.px, this.py, '#FFD533', 24 + this.stars * 8, 2.8);
      this._emitHUD();
      if (this.callbacks.onEvent) {
        this.callbacks.onEvent({ type: 'win', stars: this.stars, deaths: this.deaths, maxCombo: this.maxCombo });
      }
      if (this.callbacks.onWin) {
        this.callbacks.onWin({
          levelIndex: this.levelIndex,
          score: this.score,
          ducks: this.ducks,
          stars: this.stars,
          maxCombo: this.maxCombo,
          deaths: this.deaths,
          timeLeft: Math.floor(this.timeLeft),
          difficulty: this.difficulty
        });
      }
    }

    _stepPhysics() {
      if (this.gameState !== 'playing') return;

      // Gravity & rolling for rocks, gems, TNT (bottom-to-top scan)
      const moved = Array.from({ length: ROWS }, () => Array(COLS).fill(false));

      for (let y = ROWS - 2; y >= 1; y--) {
        for (let x = 1; x < COLS - 1; x++) {
          if (moved[y][x]) continue;
          const t = this.grid[y][x];
          if (!isFallable(t)) continue;

          const below = this.grid[y + 1][x];
          const isPlayerBelow = (this.px === x && this.py === y + 1);
          const wasFalling = this.falling[y][x];

          // Magic wall conversion!
          if (t === T.ROCK && below === T.MAGIC && this.magicActive) {
            const underMagic = y + 2 < ROWS ? this.grid[y + 2][x] : T.STEEL;
            if (underMagic === T.EMPTY && !(this.px === x && this.py === y + 2)) {
              this._setCell(x, y, T.EMPTY);
              this._setCell(x, y + 2, T.GEM);
              this.falling[y + 2][x] = true;
              moved[y + 2][x] = true;
              this._spawnParticles(x, y + 1, this.biome.gem1, 10, 1.8);
              if (this.audio) this.audio.playMagic();
              continue;
            }
          }

          // Fall straight down
          if (below === T.EMPTY && !isPlayerBelow) {
            this._setCell(x, y + 1, t);
            this._setCell(x, y, T.EMPTY);
            this.falling[y + 1][x] = true;
            moved[y + 1][x] = true;
            continue;
          }

          // Falling object hits player!
          if (wasFalling && isPlayerBelow) {
            if (t === T.TNT) {
              this._setCell(x, y, T.EMPTY);
              this._triggerExplosion(x, y + 1, false);
            } else {
              this._triggerExplosion(x, y + 1, false);
            }
            continue;
          }

          // Falling object hits enemy or TNT!
          if (wasFalling && (below === T.FIREFLY || below === T.GEMFLY)) {
            this._setCell(x, y, T.EMPTY);
            this._triggerExplosion(x, y + 1, below === T.GEMFLY);
            continue;
          }
          if (wasFalling && below === T.TNT) {
            this._setCell(x, y, T.EMPTY);
            this._triggerExplosion(x, y + 1, false);
            continue;
          }
          if (wasFalling && t === T.TNT && below !== T.EMPTY) {
            this._setCell(x, y, T.EMPTY);
            this._triggerExplosion(x, y, false);
            continue;
          }

          // Landing thud
          if (wasFalling) {
            this.falling[y][x] = false;
            if (t === T.ROCK) {
              this.shakeMag = Math.max(this.shakeMag, 2.2);
              if (this.audio) this.audio.playBoulderThud();
            }
          }

          // Roll off rounded surface
          if (isRounded(below) && !(this.px === x && this.py === y + 1)) {
            const leftFree =
              this.grid[y][x - 1] === T.EMPTY &&
              this.grid[y + 1][x - 1] === T.EMPTY &&
              !(this.px === x - 1 && this.py === y) &&
              !(this.px === x - 1 && this.py === y + 1);
            const rightFree =
              this.grid[y][x + 1] === T.EMPTY &&
              this.grid[y + 1][x + 1] === T.EMPTY &&
              !(this.px === x + 1 && this.py === y) &&
              !(this.px === x + 1 && this.py === y + 1);

            if (leftFree) {
              this._setCell(x - 1, y, t);
              this._setCell(x, y, T.EMPTY);
              this.falling[y][x - 1] = true;
              moved[y][x - 1] = true;
            } else if (rightFree) {
              this._setCell(x + 1, y, t);
              this._setCell(x, y, T.EMPTY);
              this.falling[y][x + 1] = true;
              moved[y][x + 1] = true;
            }
          }
        }
      }

      // Enemy movement (Firefly hugs left wall, Gemfly hugs right wall)
      const nextEnemies = [];
      for (const e of this.enemies) {
        if (this.grid[e.y][e.x] !== e.type) continue;

        // Touching player -> boom!
        if (Math.abs(e.x - this.px) + Math.abs(e.y - this.py) === 1) {
          this._triggerExplosion(e.x, e.y, e.type === T.GEMFLY);
          continue;
        }

        const turnOrder = e.type === T.FIREFLY
          ? [(e.dir + 3) % 4, e.dir, (e.dir + 1) % 4, (e.dir + 2) % 4]
          : [(e.dir + 1) % 4, e.dir, (e.dir + 3) % 4, (e.dir + 2) % 4];

        let movedE = false;
        for (const nd of turnOrder) {
          const nx = e.x + DIRS[nd].dx;
          const ny = e.y + DIRS[nd].dy;
          if (this._cell(nx, ny) === T.EMPTY && !(nx === this.px && ny === this.py)) {
            this._setCell(e.x, e.y, T.EMPTY);
            this._setCell(nx, ny, e.type);
            e.x = nx;
            e.y = ny;
            e.dir = nd;
            movedE = true;
            break;
          }
        }
        nextEnemies.push(e);
        void movedE;
      }
      this.enemies = nextEnemies;

      // Amoeba / Growing Lava expansion
      this.amoebaTick++;
      if (this.amoebaTick >= 10) {
        this.amoebaTick = 0;
        const amoebaTiles = [];
        const growthTargets = [];
        for (let y = 1; y < ROWS - 1; y++) {
          for (let x = 1; x < COLS - 1; x++) {
            if (this.grid[y][x] === T.AMOEBA) {
              amoebaTiles.push({ x, y });
              for (const d of DIRS) {
                const nx = x + d.dx;
                const ny = y + d.dy;
                const c = this._cell(nx, ny);
                if (c === T.EMPTY || c === T.DIRT) {
                  growthTargets.push({ x: nx, y: ny });
                }
              }
            }
          }
        }
        if (amoebaTiles.length > 0) {
          if (growthTargets.length === 0) {
            // Trapped! Turn EVERY amoeba tile into a DIAMOND!
            amoebaTiles.forEach((p) => {
              this._setCell(p.x, p.y, T.GEM);
              this._spawnParticles(p.x, p.y, this.biome.gem1, 6, 1.4);
            });
            this._spawnPopup(amoebaTiles[0].x, amoebaTiles[0].y, 'TRAPPED! GEMS!', this.biome.gem1);
            if (this.audio) this.audio.playMagic();
          } else if (amoebaTiles.length < 32 && Math.random() < 0.55) {
            const pick = growthTargets[Math.floor(Math.random() * growthTargets.length)];
            this._setCell(pick.x, pick.y, T.AMOEBA);
          }
        }
      }

      // Check danger above CroCkY for funny PANIC reaction!
      if (
        this.crocky.state === 'idle' &&
        (isFallable(this._cell(this.px, this.py - 1)) ||
          (this._cell(this.px, this.py - 1) === T.EMPTY && this.falling[this.py - 2] && this.falling[this.py - 2][this.px]))
      ) {
        this.crocky.setState('panic', 0.3);
      }
    }

    update(dt) {
      this.animTime += dt;
      this.crocky.update(dt, false);

      // Smooth visual interpolation for CroCkY
      const lerp = 1 - Math.exp(-dt * 20);
      this.drawPx += (this.px - this.drawPx) * lerp;
      this.drawPy += (this.py - this.drawPy) * lerp;

      // Shake decay
      this.shakeMag = Math.max(0, this.shakeMag - dt * 28);

      // Update explosions
      this.explosions = this.explosions.filter((ex) => {
        ex.timer -= dt;
        return ex.timer > 0;
      });

      // Update particles
      this.particles = this.particles.filter((p) => {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += this.tileSize * 5.2 * dt;
        return p.life > 0;
      });

      // Update popups
      this.popups = this.popups.filter((pp) => {
        pp.life -= dt;
        pp.y -= this.tileSize * 1.1 * dt;
        return pp.life > 0;
      });

      if (this.paused) return;

      if (this.gameState === 'dead') {
        this.stateDelay -= dt;
        if (this.stateDelay <= 0) {
          this.loadLevel(this.levelIndex, true);
        }
        return;
      }

      if (this.gameState === 'gameover') {
        this.stateDelay -= dt;
        if (this.stateDelay <= 0) {
          this.gameState = 'idle';
          if (this.callbacks.onLose) {
            this.callbacks.onLose({ levelIndex: this.levelIndex, score: this.score });
          }
        }
        return;
      }

      if (this.gameState !== 'playing') return;

      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      if (this.comboTimer > 0) {
        this.comboTimer = Math.max(0, this.comboTimer - dt);
        if (this.comboTimer === 0 && this.combo > 0) {
          this.combo = 0;
          this._emitHUD();
        }
      }
      if (this.portalCooldown > 0) this.portalCooldown -= dt;

      // Held movement repeat
      if (this.moveCooldown > 0) this.moveCooldown -= dt;
      if (this.inputDir && this.moveCooldown <= 0) {
        this._tryPlayerAction(this.inputDir.dx, this.inputDir.dy, this.chompHeld);
        this.moveCooldown = 0.14;
      }

      // Countdown timer
      this.secondTick += dt;
      if (this.secondTick >= 1) {
        this.secondTick -= 1;
        this.timeLeft = Math.max(0, this.timeLeft - 1);
        if (this.timeLeft <= 10 && this.timeLeft > 0 && this.audio) {
          this.audio.playTick();
        }
        if (this.timeLeft <= 0) {
          this._killPlayer();
        }
        this._emitHUD();
      }

      // Physics tick
      this.tickAcc += dt;
      while (this.tickAcc >= TICK_INTERVAL) {
        this.tickAcc -= TICK_INTERVAL;
        this._stepPhysics();
      }
    }

    _emitHUD() {
      if (this.callbacks.onHUD) {
        this.callbacks.onHUD({
          levelId: this.level.id,
          levelNameEn: this.level.nameEn,
          levelNameAr: this.level.nameAr,
          gems: this.gems,
          quota: this.quota,
          ducks: this.ducks,
          score: this.score,
          lives: this.lives,
          timeLeft: Math.ceil(this.timeLeft),
          hasKey: this.hasKey,
          exitOpen: this.exitOpen,
          shield: this.shield,
          combo: this.combo,
          comboMult: this._comboMultiplier(),
          comboRatio: this.comboTimer / COMBO_WINDOW,
          biomeId: this.biome ? this.biome.id : 'bayou',
          difficulty: this.difficulty
        });
      }
    }

    render() {
      const ctx = this.ctx;
      const b = this.biome || global.CROCKY_BIOMES.bayou;
      const ts = this.tileSize;

      // Background with biome glow + subtle vignette
      const bgGrad = ctx.createLinearGradient(0, 0, 0, this.viewH);
      bgGrad.addColorStop(0, b.bgTop);
      bgGrad.addColorStop(1, b.bgBot);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, this.viewW, this.viewH);

      const halo = ctx.createRadialGradient(
        this.viewW * 0.5, this.viewH * 0.42, ts,
        this.viewW * 0.5, this.viewH * 0.42, Math.max(this.viewW, this.viewH) * 0.7
      );
      halo.addColorStop(0, b.gemGlow.replace(/[\d.]+\)$/, '0.16)'));
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, this.viewW, this.viewH);

      // Ambient drifting spores / fireflies
      for (let i = 0; i < 18; i++) {
        const seed = i * 37.13;
        const ax = ((Math.sin(seed) * 43758.5453) % 1 + 1) % 1;
        const ay = ((Math.sin(seed + 9.7) * 24634.6345) % 1 + 1) % 1;
        const px = ax * this.viewW + Math.sin(this.animTime * 0.7 + seed) * 14;
        const py = ((ay * this.viewH - this.animTime * (8 + (i % 5) * 4)) % this.viewH + this.viewH) % this.viewH;
        const alpha = 0.14 + 0.18 * (0.5 + 0.5 * Math.sin(this.animTime * 2.6 + i));
        ctx.fillStyle = b.accent;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(px, py, 1.2 + (i % 3) * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.save();
      if (this.shakeMag > 0.2) {
        const sx = (Math.random() - 0.5) * this.shakeMag * 2;
        const sy = (Math.random() - 0.5) * this.shakeMag * 2;
        ctx.translate(sx, sy);
      }

      const boardW = COLS * ts;
      const boardH = ROWS * ts;
      const framePad = Math.max(3, ts * 0.16);

      // Beveled outer board frame
      ctx.fillStyle = b.steel2;
      this._roundRect(ctx, this.originX - framePad, this.originY - framePad, boardW + framePad * 2, boardH + framePad * 2, framePad * 1.4);
      ctx.fill();
      ctx.strokeStyle = b.accent;
      ctx.globalAlpha = 0.55 + 0.15 * Math.sin(this.animTime * 2);
      ctx.lineWidth = Math.max(1.5, ts * 0.07);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Board inner dark floor
      ctx.fillStyle = b.voidColor;
      ctx.fillRect(this.originX, this.originY, boardW, boardH);

      // Subtle floor grid & danger pulse under falling rocks
      ctx.strokeStyle = 'rgba(255,255,255,0.035)';
      ctx.lineWidth = 1;
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const px = this.originX + x * ts;
          const py = this.originY + y * ts;
          ctx.strokeRect(px + 0.5, py + 0.5, ts - 1, ts - 1);
          if (this.falling[y] && this.falling[y][x] && isFallable(this.grid[y][x])) {
            const danger = 0.3 + 0.25 * Math.sin(this.animTime * 18);
            ctx.fillStyle = `rgba(255,82,82,${danger * 0.4})`;
            ctx.fillRect(px + 1, py + 1, ts - 2, ts - 2);
          }
        }
      }

      // Draw all tiles
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const t = this.grid[y][x];
          if (t === T.EMPTY) continue;
          this._drawTile(ctx, t, this.originX + x * ts, this.originY + y * ts, ts, x, y, b);
        }
      }

      // Draw CroCkY hero + combo aura + shield bubble
      if (this.gameState !== 'idle') {
        const hx = this.originX + (this.drawPx + 0.5) * ts;
        const hy = this.originY + (this.drawPy + 0.52) * ts;
        if (this.combo >= 3) {
          const aura = ctx.createRadialGradient(hx, hy, ts * 0.2, hx, hy, ts * 0.95);
          aura.addColorStop(0, 'rgba(255,213,51,0.35)');
          aura.addColorStop(1, 'rgba(255,213,51,0)');
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(hx, hy, ts * 0.95, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.beginPath();
        ctx.ellipse(hx, hy + ts * 0.42, ts * 0.36, ts * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
        if (this.invulnTimer > 0 && Math.floor(this.animTime * 14) % 2 === 0) {
          ctx.globalAlpha = 0.45;
        }
        this.crocky.draw(ctx, hx, hy, ts * 1.12);
        ctx.globalAlpha = 1;
        if (this.shield) {
          ctx.strokeStyle = 'rgba(64,196,255,0.85)';
          ctx.lineWidth = Math.max(1.5, ts * 0.08);
          ctx.beginPath();
          ctx.arc(hx, hy, ts * 0.62, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = 'rgba(64,196,255,0.12)';
          ctx.fill();
        }
      }

      // Draw active explosions
      for (const ex of this.explosions) {
        const p = ex.timer / ex.maxTimer;
        const cx = this.originX + (ex.x + 0.5) * ts;
        const cy = this.originY + (ex.y + 0.5) * ts;
        const r = ts * (0.4 + (1 - p) * 0.45);
        const grad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
        if (ex.toGem) {
          grad.addColorStop(0, `rgba(255,255,255,${p})`);
          grad.addColorStop(0.5, `rgba(128,216,255,${p * 0.9})`);
          grad.addColorStop(1, 'rgba(0,145,234,0)');
        } else {
          grad.addColorStop(0, `rgba(255,255,210,${p})`);
          grad.addColorStop(0.45, `rgba(255,152,0,${p * 0.95})`);
          grad.addColorStop(1, 'rgba(213,0,0,0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Particles
      for (const p of this.particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Floating text popups
      ctx.textAlign = 'center';
      ctx.font = `900 ${Math.max(11, Math.round(ts * 0.44))}px system-ui, sans-serif`;
      for (const pp of this.popups) {
        ctx.globalAlpha = Math.max(0, Math.min(1, (pp.life / pp.maxLife) * 1.4));
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.lineWidth = 3;
        ctx.strokeText(pp.text, pp.x, pp.y);
        ctx.fillStyle = pp.color;
        ctx.fillText(pp.text, pp.x, pp.y);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
    }

    _drawTile(ctx, t, px, py, ts, gx, gy, b) {
      const cx = px + ts * 0.5;
      const cy = py + ts * 0.5;
      const time = this.animTime;

      if (t === T.DIRT) {
        const n = this.dirtNoise[gy][gx];
        ctx.fillStyle = n.s1 > 0.5 ? b.dirt1 : b.dirt2;
        ctx.fillRect(px, py, ts, ts);
        // Subtle texture pebbles
        ctx.fillStyle = b.dirtSpeck;
        ctx.fillRect(px + n.s1 * ts * 0.7 + 1, py + n.s2 * ts * 0.7 + 1, Math.max(2, ts * 0.14), Math.max(2, ts * 0.12));
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(px + n.s3 * ts * 0.65 + 1, py + n.s1 * ts * 0.6 + 2, Math.max(2, ts * 0.13), Math.max(2, ts * 0.11));
        return;
      }

      if (t === T.STEEL) {
        ctx.fillStyle = b.steel2;
        ctx.fillRect(px, py, ts, ts);
        ctx.fillStyle = b.steel1;
        ctx.fillRect(px + 1, py + 1, ts - 2, ts - 2);
        // Bevel highlight
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(px + 1, py + 1, ts - 2, Math.max(2, ts * 0.12));
        // Corner rivets
        const rv = Math.max(1.2, ts * 0.07);
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.arc(px + ts * 0.22, py + ts * 0.22, rv, 0, Math.PI * 2);
        ctx.arc(px + ts * 0.78, py + ts * 0.22, rv, 0, Math.PI * 2);
        ctx.arc(px + ts * 0.22, py + ts * 0.78, rv, 0, Math.PI * 2);
        ctx.arc(px + ts * 0.78, py + ts * 0.78, rv, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      if (t === T.BRICK) {
        ctx.fillStyle = b.brick2;
        ctx.fillRect(px, py, ts, ts);
        const pad = Math.max(1, ts * 0.06);
        const r = Math.max(2, ts * 0.14);
        ctx.fillStyle = b.brick1;
        this._roundRect(ctx, px + pad, py + pad, ts - pad * 2, ts * 0.44 - pad, r);
        ctx.fill();
        this._roundRect(ctx, px + pad, py + ts * 0.52, ts * 0.48 - pad, ts * 0.46 - pad, r);
        ctx.fill();
        this._roundRect(ctx, px + ts * 0.52, py + ts * 0.52, ts * 0.48 - pad * 1.4, ts * 0.46 - pad, r);
        ctx.fill();
        return;
      }

      if (t === T.ROCK) {
        const r = ts * 0.43;
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.beginPath();
        ctx.arc(cx + 1, cy + 2, r, 0, Math.PI * 2);
        ctx.fill();
        const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
        grad.addColorStop(0, '#B0BEC5');
        grad.addColorStop(0.55, '#607D8B');
        grad.addColorStop(1, '#37474F');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        // Shine spot
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.ellipse(cx - r * 0.32, cy - r * 0.32, r * 0.24, r * 0.15, -0.6, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      if (t === T.GEM) {
        const pulse = 1 + Math.sin(time * 5 + gx + gy) * 0.08;
        const r = ts * 0.38 * pulse;
        // Glow
        ctx.fillStyle = b.gemGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2);
        ctx.fill();
        // Diamond shape
        ctx.fillStyle = b.gem1;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1, ts * 0.05);
        ctx.beginPath();
        ctx.moveTo(cx, cy - r);
        ctx.lineTo(cx + r * 0.85, cy - r * 0.1);
        ctx.lineTo(cx, cy + r);
        ctx.lineTo(cx - r * 0.85, cy - r * 0.1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Lower facet
        ctx.fillStyle = b.gem2;
        ctx.beginPath();
        ctx.moveTo(cx, cy - r * 0.1);
        ctx.lineTo(cx + r * 0.85, cy - r * 0.1);
        ctx.lineTo(cx, cy + r);
        ctx.closePath();
        ctx.fill();
        return;
      }

      if (t === T.DUCK) {
        const bob = Math.sin(time * 4.5 + gx) * ts * 0.06;
        const u = ts / 32;
        ctx.save();
        ctx.translate(cx, cy + bob);
        // Glow ring
        ctx.fillStyle = 'rgba(255,213,51,0.28)';
        ctx.beginPath();
        ctx.arc(0, 0, ts * 0.42, 0, Math.PI * 2);
        ctx.fill();
        // Body
        ctx.fillStyle = '#FFD533';
        ctx.strokeStyle = '#7A5200';
        ctx.lineWidth = Math.max(1, 1.5 * u);
        ctx.beginPath();
        ctx.ellipse(-1 * u, 4 * u, 9 * u, 6.5 * u, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Head
        ctx.beginPath();
        ctx.arc(4 * u, -4 * u, 5.5 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Beak
        ctx.fillStyle = '#FF7B00';
        ctx.beginPath();
        ctx.moveTo(8.5 * u, -4.5 * u);
        ctx.lineTo(13.5 * u, -2.5 * u);
        ctx.lineTo(8.5 * u, -1 * u);
        ctx.closePath();
        ctx.fill();
        // Eye
        ctx.fillStyle = '#182218';
        ctx.beginPath();
        ctx.arc(5.5 * u, -5 * u, 1.3 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      if (t === T.EXIT) {
        const open = this.exitOpen;
        ctx.fillStyle = open ? '#1B5E20' : '#3E2723';
        ctx.fillRect(px + 1, py + 1, ts - 2, ts - 2);
        ctx.strokeStyle = open ? '#AEEA00' : '#FFAB00';
        ctx.lineWidth = Math.max(2, ts * 0.1);
        ctx.strokeRect(px + ts * 0.12, py + ts * 0.12, ts * 0.76, ts * 0.76);
        if (open) {
          const glow = 0.55 + Math.sin(time * 7) * 0.3;
          ctx.fillStyle = `rgba(122,216,62,${glow})`;
          ctx.fillRect(px + ts * 0.22, py + ts * 0.22, ts * 0.56, ts * 0.56);
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(time * 1.6);
          ctx.strokeStyle = 'rgba(238,255,209,0.9)';
          ctx.lineWidth = Math.max(1.5, ts * 0.07);
          for (let i = 0; i < 4; i++) {
            ctx.rotate(Math.PI / 2);
            ctx.beginPath();
            ctx.moveTo(ts * 0.14, 0);
            ctx.lineTo(ts * 0.32, 0);
            ctx.stroke();
          }
          ctx.restore();
        } else {
          ctx.fillStyle = '#FFD54F';
          ctx.beginPath();
          ctx.arc(cx, cy, ts * 0.12, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }

      if (t === T.MAGIC) {
        ctx.fillStyle = '#283593';
        ctx.fillRect(px, py, ts, ts);
        const shift = (time * 40) % ts;
        ctx.fillStyle = '#7C4DFF';
        ctx.fillRect(px + 2, py + ts * 0.25, ts - 4, ts * 0.2);
        ctx.fillStyle = '#18FFFF';
        ctx.fillRect(px + shift * 0.3, py + ts * 0.62, ts * 0.55, ts * 0.14);
        return;
      }

      if (t === T.TNT) {
        const w = ts * 0.72;
        const h = ts * 0.8;
        ctx.fillStyle = '#D32F2F';
        ctx.strokeStyle = '#4E0D0D';
        ctx.lineWidth = Math.max(1.2, ts * 0.05);
        this._roundRect(ctx, cx - w / 2, cy - h / 2, w, h, ts * 0.14);
        ctx.fill();
        ctx.stroke();
        // Band
        ctx.fillStyle = '#FFD54F';
        ctx.fillRect(cx - w / 2 + 1, cy - ts * 0.12, w - 2, ts * 0.24);
        ctx.fillStyle = '#212121';
        ctx.font = `900 ${Math.max(7, Math.round(ts * 0.26))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('TNT', cx, cy + 0.5);
        ctx.textBaseline = 'alphabetic';
        return;
      }

      if (t === T.FIREFLY || t === T.GEMFLY) {
        const isGem = t === T.GEMFLY;
        const flap = Math.sin(time * 24 + gx) * ts * 0.12;
        ctx.save();
        ctx.translate(cx, cy);
        // Wings
        ctx.fillStyle = isGem ? 'rgba(255,128,171,0.85)' : 'rgba(255,209,128,0.85)';
        ctx.beginPath();
        ctx.ellipse(-ts * 0.22, -flap * 0.5, ts * 0.2, ts * 0.13, -0.4, 0, Math.PI * 2);
        ctx.ellipse(ts * 0.22, -flap * 0.5, ts * 0.2, ts * 0.13, 0.4, 0, Math.PI * 2);
        ctx.fill();
        // Body
        ctx.fillStyle = isGem ? '#E040FB' : '#FF5722';
        ctx.strokeStyle = '#111';
        ctx.lineWidth = Math.max(1, ts * 0.05);
        ctx.beginPath();
        ctx.arc(0, 0, ts * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Eyes
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(-ts * 0.09, -ts * 0.05, ts * 0.07, 0, Math.PI * 2);
        ctx.arc(ts * 0.09, -ts * 0.05, ts * 0.07, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.arc(-ts * 0.09, -ts * 0.05, ts * 0.035, 0, Math.PI * 2);
        ctx.arc(ts * 0.09, -ts * 0.05, ts * 0.035, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      if (t === T.AMOEBA) {
        const wob = Math.sin(time * 5 + gx * 1.7 + gy * 2.1) * ts * 0.06;
        ctx.fillStyle = '#FF5722';
        ctx.beginPath();
        ctx.roundRect(px + 2, py + 2, ts - 4, ts - 4, ts * 0.3);
        ctx.fill();
        ctx.fillStyle = '#FFD54F';
        ctx.beginPath();
        ctx.arc(cx + wob, cy - wob * 0.5, ts * 0.16, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      if (t === T.KEY) {
        const bob = Math.sin(time * 4 + gx) * ts * 0.06;
        ctx.save();
        ctx.translate(cx, cy + bob);
        ctx.strokeStyle = '#FFD54F';
        ctx.fillStyle = '#FFA000';
        ctx.lineWidth = Math.max(2, ts * 0.11);
        ctx.beginPath();
        ctx.arc(-ts * 0.16, 0, ts * 0.16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(ts * 0.32, 0);
        ctx.lineTo(ts * 0.32, ts * 0.15);
        ctx.moveTo(ts * 0.18, 0);
        ctx.lineTo(ts * 0.18, ts * 0.12);
        ctx.stroke();
        ctx.restore();
        return;
      }

      if (t === T.LOCK) {
        ctx.fillStyle = '#4E342E';
        ctx.fillRect(px + 1, py + 1, ts - 2, ts - 2);
        ctx.strokeStyle = '#FFD54F';
        ctx.lineWidth = Math.max(1.5, ts * 0.08);
        ctx.strokeRect(px + ts * 0.15, py + ts * 0.15, ts * 0.7, ts * 0.7);
        ctx.fillStyle = '#FFD54F';
        ctx.beginPath();
        ctx.arc(cx, cy - ts * 0.05, ts * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(cx - ts * 0.05, cy, ts * 0.1, ts * 0.2);
        return;
      }

      if (t === T.CRUMBLE) {
        const armed = this.crumbleArmed[gy][gx];
        ctx.fillStyle = armed ? '#8D6E63' : '#A1887F';
        ctx.fillRect(px + 1, py + 1, ts - 2, ts - 2);
        ctx.strokeStyle = '#3E2723';
        ctx.lineWidth = Math.max(1.2, ts * 0.06);
        ctx.beginPath();
        ctx.moveTo(px + ts * 0.15, py + ts * 0.2);
        ctx.lineTo(cx, cy);
        ctx.lineTo(px + ts * 0.85, py + ts * 0.75);
        ctx.moveTo(cx, cy);
        ctx.lineTo(px + ts * 0.22, py + ts * 0.82);
        ctx.stroke();
        return;
      }

      if (t === T.PORTAL1 || t === T.PORTAL2) {
        const pColor = t === T.PORTAL1 ? '#40C4FF' : '#E040FB';
        ctx.fillStyle = '#263238';
        ctx.beginPath();
        ctx.arc(cx, cy, ts * 0.44, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = pColor;
        ctx.lineWidth = Math.max(2, ts * 0.11);
        ctx.beginPath();
        ctx.arc(cx, cy, ts * 0.34, time * 4, time * 4 + Math.PI * 1.5);
        ctx.stroke();
        ctx.fillStyle = pColor;
        ctx.globalAlpha = 0.55 + Math.sin(time * 6) * 0.25;
        ctx.beginPath();
        ctx.arc(cx, cy, ts * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      if (t === T.SHIELD) {
        const bob = Math.sin(time * 4.2 + gx) * ts * 0.06;
        const pulse = 1 + Math.sin(time * 5 + gy) * 0.08;
        ctx.save();
        ctx.translate(cx, cy + bob);
        ctx.fillStyle = 'rgba(64,196,255,0.3)';
        ctx.beginPath();
        ctx.arc(0, 0, ts * 0.44 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#40C4FF';
        ctx.strokeStyle = '#E1F5FE';
        ctx.lineWidth = Math.max(1, ts * 0.05);
        const sw = ts * 0.26;
        ctx.beginPath();
        ctx.moveTo(0, -sw);
        ctx.lineTo(sw, -sw * 0.55);
        ctx.lineTo(sw * 0.86, sw * 0.35);
        ctx.quadraticCurveTo(0, sw * 1.15, -sw * 0.86, sw * 0.35);
        ctx.lineTo(-sw, -sw * 0.55);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        return;
      }

      if (t === T.CLOCK) {
        const bob = Math.sin(time * 4.6 + gy) * ts * 0.06;
        ctx.save();
        ctx.translate(cx, cy + bob);
        ctx.fillStyle = 'rgba(255,213,79,0.28)';
        ctx.beginPath();
        ctx.arc(0, 0, ts * 0.43, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFD54F';
        ctx.strokeStyle = '#6D4C00';
        ctx.lineWidth = Math.max(1.2, ts * 0.06);
        ctx.beginPath();
        ctx.arc(0, 0, ts * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#3E2723';
        ctx.lineWidth = Math.max(1.5, ts * 0.07);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -ts * 0.17);
        ctx.moveTo(0, 0);
        ctx.lineTo(ts * 0.13, ts * 0.06);
        ctx.stroke();
        ctx.restore();
        return;
      }
    }

    _roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  }

  global.CroCkYGame = CroCkYGame;
})(window);
