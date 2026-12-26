// Core 2D Game Engine for Galleon Capstan: The Lost Pirate Treasure
(function () {
  const WORLD_H = 720;
  const GRAVITY = 1450;
  const WALK_SPEED = 240;
  const RUN_SPEED = 315;
  const JUMP_VEL = -595;
  const MAX_HP = 5;

  class GameEngine {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.cb = callbacks || {};

      this.mode = 'menu'; // 'menu' | 'playing' | 'paused' | 'victory' | 'gameover'
      this.levelIndex = 0;
      this.level = null;
      this.time = 0;
      this.elapsed = 0;
      this.lastFrame = 0;
      this.rafId = null;

      this.camX = 0;
      this.shake = 0;
      this.lightningAlpha = 0;
      this.lightningTimer = 4.2;
      this.windForce = 0;

      // Dynamic entities cloned per level load
      this.platforms = [];
      this.ropes = [];
      this.coins = [];
      this.capstans = [];
      this.doors = [];
      this.keys = [];
      this.barrels = [];
      this.bossBarrels = [];
      this.fallingCrates = [];
      this.ghosts = [];
      this.traps = [];
      this.decor = [];
      this.checkpoints = [];
      this.activeCheckpoint = { x: 80, y: 440 };
      this.boss = null;
      this.chest = null;
      this.exit = null;

      // VFX
      this.particles = [];
      this.floats = [];
      this.rainDrops = [];
      this.clouds = [];
      this.gulls = [];

      // Player state
      this.player = this.createPlayer(90, 450);

      // Input state
      this.input = {
        left: false,
        right: false,
        up: false,
        down: false,
        jumpHeld: false,
        jumpPressed: false,
        shift: false,
        interact: false
      };

      this.viewW = 1280;
      this.viewH = WORLD_H;
      this.scale = 1;

      this.initAmbientProps();
      this.bindInputs();
      this.resize();
      window.addEventListener('resize', () => this.resize());

      this.startLoop();
    }

    createPlayer(x, y) {
      return {
        x, y,
        w: 32,
        h: 54,
        vx: 0,
        vy: 0,
        facing: 1,
        onGround: false,
        climbing: false,
        coyote: 0,
        jumpBuf: 0,
        hp: MAX_HP,
        maxHp: MAX_HP,
        keys: 0,
        invuln: 0,
        anim: 'idle',
        animTime: 0,
        landTimer: 0,
        coinAnimTimer: 0,
        hurtTimer: 0,
        pushingCapstan: null
      };
    }

    initAmbientProps() {
      this.clouds = Array.from({ length: 8 }, (_, i) => ({
        x: i * 320 + Math.random() * 140,
        y: 55 + Math.random() * 130,
        w: 95 + Math.random() * 90,
        speed: 10 + Math.random() * 14
      }));
      this.gulls = Array.from({ length: 6 }, (_, i) => ({
        x: i * 260 + Math.random() * 180,
        y: 90 + Math.random() * 140,
        speed: 28 + Math.random() * 26,
        phase: Math.random() * Math.PI * 2
      }));
      this.rainDrops = Array.from({ length: 120 }, () => ({
        x: Math.random() * 1600,
        y: Math.random() * WORLD_H,
        len: 14 + Math.random() * 14,
        speed: 560 + Math.random() * 220
      }));
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const cw = Math.max(320, rect.width);
      const ch = Math.max(240, rect.height);
      this.canvas.width = Math.round(cw * dpr);
      this.canvas.height = Math.round(ch * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      this.scale = ch / WORLD_H;
      this.viewW = cw / this.scale;
      this.viewH = WORLD_H;
    }

    bindInputs() {
      const mapKey = (e, down) => {
        const code = e.code;
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)) {
          e.preventDefault();
        }
        if (down && window.Sound) window.Sound.init();

        if (code === 'ArrowLeft' || code === 'KeyA') this.input.left = down;
        if (code === 'ArrowRight' || code === 'KeyD') this.input.right = down;
        if (code === 'ArrowUp' || code === 'KeyW') {
          if (down && !this.input.up) {
            this.input.jumpPressed = true;
          }
          this.input.up = down;
          this.input.jumpHeld = down || this.input.jumpHeld && code !== 'ArrowUp' && code !== 'KeyW';
        }
        if (code === 'ArrowDown' || code === 'KeyS') this.input.down = down;
        if (code === 'Space') {
          if (down && !this.input.jumpHeld) {
            this.input.jumpPressed = true;
          }
          this.input.jumpHeld = down;
        }
        if (code === 'ShiftLeft' || code === 'ShiftRight') this.input.shift = down;
        if (code === 'KeyE') this.input.interact = down;
        if (code === 'Escape' && down) {
          if (this.mode === 'playing') {
            this.pause();
          } else if (this.mode === 'paused') {
            this.resume();
          }
        }
      };

      window.addEventListener('keydown', e => mapKey(e, true));
      window.addEventListener('keyup', e => mapKey(e, false));
      window.addEventListener('blur', () => {
        this.input.left = this.input.right = this.input.up = this.input.down = false;
        this.input.jumpHeld = this.input.shift = this.input.interact = false;
      });
    }

    setTouchInput(key, active) {
      if (active && window.Sound) window.Sound.init();
      if (key === 'jump') {
        if (active && !this.input.jumpHeld) this.input.jumpPressed = true;
        this.input.jumpHeld = active;
        this.input.up = active;
      } else {
        this.input[key] = active;
      }
    }

    loadLevel(levelNum) {
      const idx = Math.max(0, Math.min(window.GAME_LEVELS.length - 1, levelNum - 1));
      this.levelIndex = idx;
      const src = window.GAME_LEVELS[idx];
      this.level = src;

      this.elapsed = 0;
      this.shake = 0;
      this.lightningAlpha = 0;
      this.lightningTimer = 3.5 + Math.random() * 2.5;
      this.particles = [];
      this.floats = [];
      this.bossBarrels = [];

      this.platforms = src.platforms.map(p => ({
        ...p,
        baseX: p.x,
        baseY: p.y,
        y: typeof p.startY === 'number' ? p.startY : p.y,
        dx: 0,
        dy: 0,
        state: 'solid', // 'solid' | 'shaking' | 'broken'
        timer: 0,
        movePhase: Math.random() * Math.PI * 2
      }));

      this.ropes = src.ropes.map(r => ({ ...r }));

      this.coins = src.coins.map((c, i) => ({
        id: c.id,
        x: c.x,
        y: c.y,
        phase: i * 1.1,
        collected: window.GameStorage.hasCoin(c.id)
      }));

      this.capstans = src.capstans.map(cap => ({
        ...cap,
        progress: 0,
        angle: 0,
        done: false
      }));

      this.doors = src.doors.map(d => ({
        ...d,
        open: false,
        openOffset: 0,
        opening: false
      }));

      this.keys = (src.keys || []).map(k => ({ ...k, collected: false }));

      this.barrels = (src.barrels || []).map(b => ({
        ...b,
        vx: -Math.abs(b.speed),
        angle: 0
      }));

      this.fallingCrates = (src.fallingCrates || []).map(fc => ({
        ...fc,
        state: 'idle', // 'idle' | 'warn' | 'fall' | 'rest'
        timer: Math.random() * 1.2,
        vy: 0
      }));

      this.ghosts = (src.ghosts || []).map(g => ({ ...g }));

      this.traps = (src.traps || []).map(t => ({
        ...t,
        angle: 0,
        bobX: t.pivotX || 0,
        bobY: (t.pivotY || 0) + (t.length || 0),
        cx: t.baseX || t.x || 0,
        cy: t.baseY || t.y || 0
      }));

      this.decor = (src.decor || []).map(d => ({ ...d }));

      this.checkpoints = (src.checkpoints || []).map(cp => ({
        ...cp,
        activated: false
      }));
      this.activeCheckpoint = { x: src.spawn.x, y: src.spawn.y };

      this.boss = src.boss
        ? {
            ...src.boss,
            vx: 0,
            facing: -1,
            state: 'patrol', // 'patrol' | 'windup' | 'charge' | 'dizzy'
            stateTimer: 1.4,
            invuln: 0,
            defeated: false,
            activated: false
          }
        : null;

      this.chest = src.chest
        ? { ...src.chest, opened: false, openAmt: 0 }
        : null;

      this.exit = src.exit ? { ...src.exit } : null;

      this.player = this.createPlayer(src.spawn.x, src.spawn.y);
      this.camX = 0;

      if (window.Sound) {
        window.Sound.init();
        window.Sound.setTheme(src.theme);
      }

      this.mode = 'playing';
      this.emitHud();
      if (this.cb.onToast) {
        this.cb.onToast(`LEVEL ${src.num}: ${src.name}`, 2.6);
      }
    }

    restartLevel() {
      if (this.level) {
        this.loadLevel(this.level.num);
      }
    }

    pause() {
      if (this.mode !== 'playing') return;
      this.mode = 'paused';
      if (this.cb.onPause) this.cb.onPause(this.level);
    }

    resume() {
      if (this.mode !== 'paused') return;
      this.mode = 'playing';
      this.lastFrame = performance.now();
      if (this.cb.onResume) this.cb.onResume();
    }

    goToMenu() {
      this.mode = 'menu';
      if (window.Sound) window.Sound.setTheme('sunny');
      if (this.cb.onMenu) this.cb.onMenu();
    }

    startLoop() {
      this.lastFrame = performance.now();
      const step = (now) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrame) / 1000));
        this.lastFrame = now;
        this.time += dt;

        if (this.mode === 'playing') {
          this.update(dt);
        } else if (this.mode === 'victory') {
          this.player.anim = 'victory';
          this.player.animTime += dt;
          this.updateParticles(dt);
          if (this.chest && this.chest.opened) {
            this.chest.openAmt = Math.min(1, this.chest.openAmt + dt * 2.2);
          }
          if (Math.random() < 0.25) {
            this.spawnBurst(this.player.x + 16, this.player.y - 30, '#ffd447', 2, 180);
          }
        } else if (this.mode === 'menu') {
          this.updateAmbient(dt);
        }

        this.render();
        this.rafId = requestAnimationFrame(step);
      };
      this.rafId = requestAnimationFrame(step);
    }

    updateAmbient(dt) {
      for (const c of this.clouds) {
        c.x -= c.speed * dt;
        if (c.x < -c.w - 40) c.x = this.viewW + 80;
      }
      for (const g of this.gulls) {
        g.x += g.speed * dt;
        if (g.x > this.viewW + 80) g.x = -60;
      }
    }

    update(dt) {
      this.elapsed += dt;
      this.updateAmbient(dt);

      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 28);

      // Storm weather & lightning
      if (this.level.rain) {
        for (const d of this.rainDrops) {
          d.x -= 160 * dt;
          d.y += d.speed * dt;
          if (d.y > WORLD_H) {
            d.y = -20;
            d.x = Math.random() * (this.viewW + 260);
          }
          if (d.x < -40) d.x += this.viewW + 280;
        }
        this.lightningTimer -= dt;
        if (this.lightningTimer <= 0) {
          this.lightningAlpha = 0.85;
          this.lightningTimer = 4.5 + Math.random() * 5.0;
          if (window.Sound) window.Sound.playThunder();
        }
      }
      if (this.lightningAlpha > 0) {
        this.lightningAlpha = Math.max(0, this.lightningAlpha - dt * 2.4);
      }

      // Wind gusts on Level 2
      if (this.level.wind) {
        this.windForce = Math.sin(this.time * 0.7) * 58;
      } else {
        this.windForce = 0;
      }

      this.updatePlatforms(dt);
      this.updateCapstans(dt);
      this.updateDoors(dt);
      this.updatePlayer(dt);
      this.updateCoinsAndKeys(dt);
      this.updateEnemiesAndTraps(dt);
      this.updateBoss(dt);
      this.updateChestAndExit(dt);
      this.updateCheckpoints();
      this.updateParticles(dt);

      // Smooth side-scrolling camera with slight lookahead
      const look = this.player.facing * 90;
      const targetCam = this.player.x + this.player.w / 2 + look - this.viewW * 0.44;
      const maxCam = Math.max(0, this.level.width - this.viewW);
      const clamped = Math.max(0, Math.min(maxCam, targetCam));
      this.camX += (clamped - this.camX) * Math.min(1, dt * 6.5);

      this.input.jumpPressed = false;
      this.emitHud();
    }

    updatePlatforms(dt) {
      for (const p of this.platforms) {
        const prevX = p.x;
        const prevY = p.y;

        // Moving oscillating platforms
        if (p.move) {
          p.movePhase += dt * (p.move.speed / Math.max(20, (p.move.max - p.move.min) * 0.5));
          const t = (Math.sin(p.movePhase) + 1) * 0.5;
          if (p.move.axis === 'y') {
            p.y = p.move.min + (p.move.max - p.move.min) * t;
          } else {
            p.x = p.move.min + (p.move.max - p.move.min) * t;
          }
        }

        // Bridges lifted smoothly when linked capstan finishes
        if (p.linkedCapstan) {
          const cap = this.capstans.find(c => c.id === p.linkedCapstan);
          if (cap) {
            const desiredY = p.startY + (p.targetY - p.startY) * cap.progress;
            p.y += (desiredY - p.y) * Math.min(1, dt * 6.5);
          }
        }

        // Crumbling broken platforms
        if (p.style === 'crumble') {
          if (p.state === 'shaking') {
            p.timer -= dt;
            if (p.timer <= 0) {
              p.state = 'broken';
              p.timer = 2.8;
              this.spawnBurst(p.x + p.w / 2, p.y + 10, '#a06a38', 10, 140);
            }
          } else if (p.state === 'broken') {
            p.timer -= dt;
            if (p.timer <= 0) {
              p.state = 'solid';
            }
          }
        }

        p.dx = p.x - prevX;
        p.dy = p.y - prevY;
      }
    }

    updateCapstans(dt) {
      const p = this.player;
      p.pushingCapstan = null;

      for (const cap of this.capstans) {
        if (cap.done) continue;
        const dx = Math.abs(p.x + p.w / 2 - cap.x);
        const dy = Math.abs(p.y + p.h - cap.y);
        if (dx < 68 && dy < 42 && this.input.interact && p.onGround) {
          p.pushingCapstan = cap;
          const dur = cap.duration || 2.1;
          cap.progress = Math.min(1, cap.progress + dt / dur);
          cap.angle += dt * 4.4;
          p.vx = 0;
          p.facing = p.x + p.w / 2 <= cap.x ? 1 : -1;
          if (window.Sound) window.Sound.playCapstanRatchet();

          if (Math.random() < 0.3) {
            this.spawnBurst(cap.anchorX || cap.x, (cap.anchorBotY - (cap.anchorBotY - cap.anchorTopY) * cap.progress), '#d9c39b', 1, 55);
          }

          if (cap.progress >= 1 && !cap.done) {
            cap.done = true;
            this.shake = 10;
            if (window.Sound) window.Sound.playAnchorLock();
            this.spawnBurst(cap.x, cap.y - 60, '#ffd447', 18, 220);
            this.addFloat(cap.x, cap.y - 125, 'ANCHOR RAISED! PASSAGE OPEN!', '#57f29d');

            // Unlock linked doors
            for (const d of this.doors) {
              if (d.linkedCapstan === cap.id) {
                d.opening = true;
                if (window.Sound) window.Sound.playDoorOpen();
              }
            }
          }
        }
      }
    }

    updateDoors(dt) {
      const p = this.player;
      for (const d of this.doors) {
        if (d.open) continue;
        if (d.opening) {
          d.openOffset += dt * 135;
          if (d.openOffset >= d.h + 10) {
            d.open = true;
          }
          continue;
        }
        // Key-locked treasure doors
        if (d.kind === 'key') {
          const dist = Math.hypot((p.x + p.w / 2) - (d.x + d.w / 2), (p.y + p.h / 2) - (d.y + d.h / 2));
          if (dist < 76 && this.input.interact) {
            if (p.keys > 0) {
              p.keys--;
              d.opening = true;
              this.shake = 5;
              if (window.Sound) window.Sound.playDoorOpen();
              this.spawnBurst(d.x + d.w / 2, d.y + d.h / 2, '#ffd447', 14, 180);
              this.addFloat(d.x + d.w / 2, d.y - 20, 'DOOR UNLOCKED!', '#57f29d');
            } else {
              this.addFloat(d.x + d.w / 2, d.y - 20, 'FIND A KEY!', '#ffae73');
              this.input.interact = false;
            }
          }
        }
      }
    }

