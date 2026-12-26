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

    updatePlayer(dt) {
      const p = this.player;
      p.animTime += dt;
      if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
      if (p.landTimer > 0) p.landTimer = Math.max(0, p.landTimer - dt);
      if (p.coinAnimTimer > 0) p.coinAnimTimer = Math.max(0, p.coinAnimTimer - dt);
      if (p.hurtTimer > 0) p.hurtTimer = Math.max(0, p.hurtTimer - dt);

      // Pushing capstan overrides regular walking
      if (p.pushingCapstan) {
        p.anim = 'push';
        return;
      }

      // Check rope proximity for climbing
      const overlappingRope = this.ropes.find(r => {
        const px = p.x + p.w / 2;
        return Math.abs(px - r.x) < 22 && p.y + p.h > r.y + 6 && p.y < r.y + r.h;
      });

      if (overlappingRope && (this.input.up || this.input.down)) {
        p.climbing = true;
        p.vy = 0;
        p.x += (overlappingRope.x - (p.x + p.w / 2)) * Math.min(1, dt * 12);
      } else if (!overlappingRope) {
        p.climbing = false;
      }

      // Horizontal movement
      const maxSpd = this.input.shift ? RUN_SPEED : WALK_SPEED;
      let moveDir = 0;
      if (this.input.left) moveDir -= 1;
      if (this.input.right) moveDir += 1;

      if (moveDir !== 0) {
        p.facing = moveDir;
        p.vx = moveDir * maxSpd;
      } else {
        p.vx *= p.onGround ? Math.pow(0.001, dt) : Math.pow(0.05, dt);
        if (Math.abs(p.vx) < 4) p.vx = 0;
      }

      // Subtle wind push on stormy ocean level (only outside climbing)
      if (this.level.wind && !p.climbing) {
        p.vx += this.windForce * (p.onGround ? 0.35 : 0.72);
      }

      if (p.climbing) {
        p.vy = 0;
        if (this.input.up) p.vy = -195;
        if (this.input.down) p.vy = 195;
        if (this.input.jumpPressed && !this.input.up) {
          p.climbing = false;
          p.vy = JUMP_VEL * 0.9;
        }
        p.x += p.vx * 0.55 * dt;
        p.y += p.vy * dt;
        // Clamp to top of rope
        if (overlappingRope && p.y + p.h < overlappingRope.y + 8) {
          p.y = overlappingRope.y - p.h + 4;
          p.climbing = false;
        }
        p.onGround = false;
      } else {
        // Coyote time & jump buffering
        if (p.onGround) {
          p.coyote = 0.12;
        } else {
          p.coyote = Math.max(0, p.coyote - dt);
        }
        if (this.input.jumpPressed) {
          p.jumpBuf = 0.12;
        } else {
          p.jumpBuf = Math.max(0, p.jumpBuf - dt);
        }

        if (p.jumpBuf > 0 && p.coyote > 0) {
          p.vy = JUMP_VEL;
          p.onGround = false;
          p.coyote = 0;
          p.jumpBuf = 0;
          if (window.Sound) window.Sound.playJump();
          this.spawnBurst(p.x + p.w / 2, p.y + p.h, '#ead4ac', 5, 80);
        }

        // Variable jump height when releasing Space early
        if (!this.input.jumpHeld && p.vy < -240) {
          p.vy *= 0.86;
        }

        p.vy = Math.min(820, p.vy + GRAVITY * dt);

        // Horizontal step & collision against solid walls/doors
        p.x += p.vx * dt;
        p.x = Math.max(4, Math.min(this.level.width - p.w - 4, p.x));
        this.resolveHorizontalCollisions(p);

        // Vertical step & collision against platforms
        const wasOnGround = p.onGround;
        const prevBottom = p.y + p.h;
        p.y += p.vy * dt;
        p.onGround = false;

        for (const plat of this.platforms) {
          if (plat.state === 'broken') continue;
          const overlapX = p.x + p.w - 4 > plat.x && p.x + 4 < plat.x + plat.w;
          if (!overlapX) continue;

          // Landing on top surface
          if (p.vy >= 0 && prevBottom <= plat.y + 18 && p.y + p.h >= plat.y) {
            p.y = plat.y - p.h;
            p.vy = 0;
            p.onGround = true;
            // Carry player with moving platform / lifting bridge
            p.x += plat.dx;
            p.y += plat.dy;

            if (plat.style === 'crumble' && plat.state === 'solid') {
              plat.state = 'shaking';
              plat.timer = 0.58;
            }
          }
        }

        if (p.onGround && !wasOnGround) {
          p.landTimer = 0.14;
          if (window.Sound) window.Sound.playLand();
          this.spawnBurst(p.x + p.w / 2, p.y + p.h, '#d9be94', 5, 70);
        }
      }

      // Water hazard check
      if (p.y + p.h > this.level.waterY + 26) {
        if (window.Sound) window.Sound.playSplash();
        this.spawnBurst(p.x + p.w / 2, this.level.waterY, '#b8efff', 16, 220);
        this.damagePlayer(1, 'Swept away by the ocean waves!', true);
      }

      // Choose character animation
      if (p.hurtTimer > 0) {
        p.anim = 'hurt';
      } else if (p.coinAnimTimer > 0) {
        p.anim = 'coin';
      } else if (p.climbing) {
        p.anim = 'climb';
      } else if (!p.onGround) {
        p.anim = 'jump';
      } else if (p.landTimer > 0) {
        p.anim = 'land';
      } else if (Math.abs(p.vx) > 250) {
        p.anim = 'run';
        if (window.Sound) window.Sound.playFootstep(true);
      } else if (Math.abs(p.vx) > 22) {
        p.anim = 'walk';
        if (window.Sound) window.Sound.playFootstep(true);
      } else {
        p.anim = 'idle';
      }
    }

    resolveHorizontalCollisions(p) {
      // Closed doors (including upper lintel so players use the key / capstan)
      for (const d of this.doors) {
        if (d.open || d.opening) continue;
        if (p.y + p.h > d.y - 240 && p.y < d.y + d.h - 4) {
          if (p.x + p.w > d.x && p.x < d.x + d.w) {
            if (p.x + p.w / 2 < d.x + d.w / 2) {
              p.x = d.x - p.w;
            } else {
              p.x = d.x + d.w;
            }
            p.vx = 0;
          }
        }
      }
      // Tall solid crates (sides block walking)
      for (const plat of this.platforms) {
        if (plat.state === 'broken' || plat.style !== 'crate') continue;
        if (p.y + p.h > plat.y + 12 && p.y < plat.y + plat.h - 4) {
          if (p.x + p.w > plat.x && p.x < plat.x + plat.w) {
            if (p.x + p.w / 2 < plat.x + plat.w / 2) p.x = plat.x - p.w;
            else p.x = plat.x + plat.w;
            p.vx = 0;
          }
        }
      }
    }

    updateCoinsAndKeys() {
      const p = this.player;
      const pcx = p.x + p.w / 2;
      const pcy = p.y + p.h / 2;

      for (const c of this.coins) {
        if (c.collected) continue;
        if (Math.hypot(pcx - c.x, pcy - c.y) < 34) {
          c.collected = true;
          const isNew = window.GameStorage.collectCoin(c.id);
          if (isNew) {
            p.coinAnimTimer = 0.35;
            if (window.Sound) window.Sound.playCoin();
            this.spawnBurst(c.x, c.y, '#ffd447', 14, 175);
            this.addFloat(c.x, c.y - 18, '+1 COIN', '#ffd447');
          }
        }
      }

      for (const k of this.keys) {
        if (k.collected) continue;
        if (Math.hypot(pcx - k.x, pcy - k.y) < 36) {
          k.collected = true;
          p.keys++;
          if (window.Sound) window.Sound.playKey();
          this.spawnBurst(k.x, k.y, '#ffe478', 14, 160);
          this.addFloat(k.x, k.y - 18, 'KEY FOUND!', '#ffe478');
        }
      }
    }

    updateEnemiesAndTraps(dt) {
      const p = this.player;
      const pr = { x: p.x + 5, y: p.y + 6, w: p.w - 10, h: p.h - 10 };

      // Rolling barrels
      const allBarrels = this.barrels.concat(this.bossBarrels);
      for (let i = allBarrels.length - 1; i >= 0; i--) {
        const b = allBarrels[i];
        b.x += b.vx * dt;
        b.angle += (b.vx / (b.r || 17)) * dt;
        if (b.isBossBarrel) {
          b.life -= dt;
          if (b.life <= 0) {
            this.bossBarrels.splice(this.bossBarrels.indexOf(b), 1);
            continue;
          }
        } else {
          if (b.x < b.minX) { b.x = b.minX; b.vx = Math.abs(b.speed); }
          if (b.x > b.maxX) { b.x = b.maxX; b.vx = -Math.abs(b.speed); }
        }
        if (this.circleRectHit(b.x, b.y, b.r - 3, pr)) {
          this.damagePlayer(1, 'Flattened by a rolling barrel!');
        }
      }

      // Falling crates (telegraphed shake before dropping)
      for (const fc of this.fallingCrates) {
        if (fc.state === 'idle') {
          fc.timer -= dt;
          if (fc.timer <= 0) {
            fc.state = 'warn';
            fc.timer = 0.72;
          }
        } else if (fc.state === 'warn') {
          fc.timer -= dt;
          if (fc.timer <= 0) {
            fc.state = 'fall';
            fc.vy = 110;
          }
        } else if (fc.state === 'fall') {
          fc.vy += 980 * dt;
          fc.y += fc.vy * dt;
          if (this.rectsOverlap(pr, fc)) {
            this.damagePlayer(1, 'Struck by a falling cargo crate!');
          }
          if (fc.y >= fc.floorY) {
            fc.y = fc.floorY;
            fc.state = 'rest';
            fc.timer = 0.65;
            this.spawnBurst(fc.x + fc.w / 2, fc.y + fc.h, '#c4a072', 8, 120);
          }
        } else if (fc.state === 'rest') {
          fc.timer -= dt;
          if (fc.timer <= 0) {
            fc.y = fc.startY;
            fc.vy = 0;
            fc.state = 'idle';
            fc.timer = fc.interval || 2.8;
          }
        }
      }

      // Ghost Pirates
      for (const g of this.ghosts) {
        g.x += g.vx * dt;
        if (g.x < g.minX) { g.x = g.minX; g.vx = Math.abs(g.vx); }
        if (g.x > g.maxX) { g.x = g.maxX; g.vx = -Math.abs(g.vx); }
        const gy = g.y + Math.sin(this.time * 3.8 + g.phase) * 7;
        if (this.circleRectHit(g.x, gy, 18, pr)) {
          this.damagePlayer(1, 'Caught by a cursed Ghost Pirate!');
        }
      }

      // Traps (spikes, moving saw blades, swinging pendulums)
      for (const t of this.traps) {
        if (t.kind === 'spikes') {
          if (this.rectsOverlap(pr, { x: t.x + 4, y: t.y + 4, w: t.w - 8, h: t.h - 4 })) {
            this.damagePlayer(1, 'Watch out for ship spikes!');
          }
        } else if (t.kind === 'blade') {
          t.cx = t.baseX + Math.sin(this.time * (t.speed || 2)) * (t.moveX || 80);
          t.cy = t.baseY;
          if (this.circleRectHit(t.cx, t.cy, t.r - 3, pr)) {
            this.damagePlayer(1, 'Sliced by a spinning cargo trap!');
          }
        } else if (t.kind === 'pendulum') {
          t.angle = Math.sin(this.time * (t.speed || 2)) * (t.maxAngle || 0.7);
          t.bobX = t.pivotX + Math.sin(t.angle) * t.length;
          t.bobY = t.pivotY + Math.cos(t.angle) * t.length;
          if (this.circleRectHit(t.bobX, t.bobY, 20, pr)) {
            this.damagePlayer(1, 'Hit by a swinging anchor blade!');
          }
        }
      }
    }

    updateBoss(dt) {
      const boss = this.boss;
      if (!boss || boss.defeated) return;
      const p = this.player;

      if (boss.invuln > 0) boss.invuln = Math.max(0, boss.invuln - dt);

      // Activate boss once player enters treasure cave arena
      if (!boss.activated && p.x > boss.arenaMinX - 80) {
        boss.activated = true;
        if (this.cb.onToast) this.cb.onToast('CAPTAIN BLACKTIDE: "Arr! No one takes me treasure!"', 2.8);
      }
      if (!boss.activated) return;

      boss.stateTimer -= dt;

      if (boss.state === 'patrol') {
        const dirToPlayer = p.x < boss.x ? -1 : 1;
        boss.facing = dirToPlayer;
        boss.x += dirToPlayer * 62 * dt;
        if (boss.stateTimer <= 0) {
          boss.state = 'windup';
          boss.stateTimer = 0.78;
          // Phase 2 (<=2 HP): toss a rolling barrel!
          if (boss.hp <= 2) {
            this.bossBarrels.push({
              x: boss.x + boss.w / 2,
              y: boss.floorY - 17,
              vx: boss.facing * 235,
              speed: 235,
              r: 17,
              angle: 0,
              life: 3.0,
              isBossBarrel: true
            });
          }
        }
      } else if (boss.state === 'windup') {
        if (boss.stateTimer <= 0) {
          boss.state = 'charge';
          boss.vx = boss.facing * (boss.hp <= 2 ? 320 : 265);
          boss.stateTimer = 1.65;
        }
      } else if (boss.state === 'charge') {
        boss.x += boss.vx * dt;
        if (boss.x <= boss.arenaMinX || boss.x + boss.w >= boss.arenaMaxX || boss.stateTimer <= 0) {
          boss.x = Math.max(boss.arenaMinX, Math.min(boss.arenaMaxX - boss.w, boss.x));
          boss.state = 'dizzy';
          boss.stateTimer = 2.35;
          this.shake = 8;
          if (window.Sound) window.Sound.playLand();
          this.spawnBurst(boss.x + boss.w / 2, boss.y + 20, '#ffe26a', 8, 120);
        }
      } else if (boss.state === 'dizzy') {
        if (boss.stateTimer <= 0) {
          boss.state = 'patrol';
          boss.stateTimer = 1.2;
        }
      }

      // Clamp boss inside arena
      boss.x = Math.max(boss.arenaMinX, Math.min(boss.arenaMaxX - boss.w, boss.x));

      // Player vs Boss collision (head stomp check!)
      const pr = { x: p.x + 4, y: p.y + 4, w: p.w - 8, h: p.h - 6 };
      const br = { x: boss.x + 6, y: boss.y + 6, w: boss.w - 12, h: boss.h - 8 };
      if (this.rectsOverlap(pr, br)) {
        const stomping = p.vy > 0 && p.y + p.h < boss.y + 46;
        if (stomping && boss.invuln <= 0) {
          boss.hp--;
          boss.invuln = 0.85;
          boss.state = 'patrol';
          boss.stateTimer = 1.1;
          p.vy = -490;
          this.shake = 12;
          if (window.Sound) window.Sound.playBossHit();
          this.spawnBurst(boss.x + boss.w / 2, boss.y + 18, '#ffd447', 16, 210);
          this.addFloat(boss.x + boss.w / 2, boss.y - 16, `HIT! (${boss.hp} LEFT)`, '#ff9d5c');

          if (boss.hp <= 0) {
            boss.defeated = true;
            this.bossBarrels = [];
            this.shake = 16;
            if (window.Sound) window.Sound.playAnchorLock();
            this.spawnBurst(boss.x + boss.w / 2, boss.y + boss.h / 2, '#ffd447', 34, 280);
            this.addFloat(boss.x + boss.w / 2, boss.y - 20, 'CAPTAIN DEFEATED!', '#57f29d');
            for (const d of this.doors) {
              if (d.linkedBoss) d.opening = true;
            }
            if (this.cb.onToast) this.cb.onToast('Victory! Grab the final coin & open the Legendary Chest!', 3.2);
          }
        } else if (!stomping) {
          this.damagePlayer(1, 'Struck by Captain Blacktide!');
        }
      }
    }

    updateCheckpoints() {
      const p = this.player;
      for (const cp of this.checkpoints) {
        if (cp.activated) continue;
        if (Math.abs(p.x + p.w / 2 - cp.x) < 42 && Math.abs(p.y + p.h - cp.y) < 70) {
          cp.activated = true;
          this.activeCheckpoint = { x: cp.x - 16, y: cp.y - 58 };
          this.spawnBurst(cp.x, cp.y - 45, '#ffd447', 10, 110);
          this.addFloat(cp.x, cp.y - 78, 'CHECKPOINT!', '#ffe899');
        }
      }
    }

    getLevelCoinCount() {
      return this.coins.filter(c => c.collected).length;
    }

    updateChestAndExit(dt) {
      const p = this.player;
      const pcx = p.x + p.w / 2;
      const pcy = p.y + p.h / 2;
      const levelCoins = this.getLevelCoinCount();

      // Level 5 Legendary Treasure Chest
      if (this.chest) {
        if (this.chest.opened) {
          this.chest.openAmt = Math.min(1, this.chest.openAmt + dt * 2.2);
        } else {
          const dist = Math.hypot(pcx - this.chest.x, pcy - (this.chest.y - 24));
          if (dist < 85 && this.input.interact) {
            if (levelCoins < 5) {
              this.input.interact = false;
              if (this.cb.onToast) this.cb.onToast(`Find all 5 coins in this level first! (${levelCoins}/5)`, 2.2);
            } else {
              this.chest.opened = true;
              this.shake = 10;
              if (window.Sound) window.Sound.playChestOpen();
              this.spawnBurst(this.chest.x, this.chest.y - 30, '#ffd447', 38, 280);
              this.finishLevel();
            }
          }
        }
      }

      // Standard Exit Portal (Levels 1-4)
      if (this.exit) {
        const dist = Math.hypot(pcx - this.exit.x, pcy - (this.exit.y - 38));
        if (dist < 56) {
          if (levelCoins >= 5) {
            this.finishLevel();
          } else if (!this.exitWarned) {
            this.exitWarned = true;
            if (this.cb.onToast) this.cb.onToast(`Collect all 5 golden coins to sail onward! (${levelCoins}/5)`, 2.4);
          }
        } else if (dist > 110) {
          this.exitWarned = false;
        }
      }
    }

    finishLevel() {
      if (this.mode !== 'playing') return;
      this.mode = 'victory';
      window.GameStorage.completeLevel(this.level.num, this.elapsed);
      if (window.Sound) window.Sound.playVictory();
      this.spawnBurst(this.player.x + 16, this.player.y, '#ffd447', 30, 260);
      this.emitHud();
      if (this.cb.onVictory) {
        this.cb.onVictory({
          level: this.level,
          levelCoins: this.getLevelCoinCount(),
          totalCoins: window.GameStorage.getTotalCoins(),
          elapsed: this.elapsed
        });
      }
    }

    damagePlayer(amount, reason, respawnAtCheckpoint = false) {
      const p = this.player;
      if (p.invuln > 0 && !respawnAtCheckpoint) return;

      p.hp = Math.max(0, p.hp - amount);
      p.invuln = 1.35;
      p.hurtTimer = 0.35;
      p.vy = -340;
      p.vx = -p.facing * 180;
      this.shake = 9;
      if (window.Sound && !respawnAtCheckpoint) window.Sound.playHurt();
      this.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#ff6152', 12, 160);

      if (p.hp <= 0) {
        this.mode = 'gameover';
        if (window.Sound) window.Sound.playGameOver();
        this.emitHud();
        if (this.cb.onGameOver) {
          this.cb.onGameOver({
            reason,
            levelCoins: this.getLevelCoinCount(),
            totalCoins: window.GameStorage.getTotalCoins()
          });
        }
        return;
      }

      if (respawnAtCheckpoint) {
        p.x = this.activeCheckpoint.x;
        p.y = this.activeCheckpoint.y;
        p.vx = 0;
        p.vy = 0;
        p.climbing = false;
      }
    }

    spawnBurst(x, y, color, count, speed) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = speed * (0.35 + Math.random() * 0.75);
        this.particles.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 45,
          r: 2.5 + Math.random() * 3.5,
          color,
          life: 0.45 + Math.random() * 0.45,
          maxLife: 0.9
        });
      }
    }

    addFloat(x, y, text, color) {
      this.floats.push({ x, y, text, color, life: 1.25, maxLife: 1.25 });
    }

    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 420 * dt;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.floats.length - 1; i >= 0; i--) {
        const fl = this.floats[i];
        fl.y -= 36 * dt;
        fl.life -= dt;
        if (fl.life <= 0) this.floats.splice(i, 1);
      }
    }

    rectsOverlap(a, b) {
      return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    }

    circleRectHit(cx, cy, r, rect) {
      const nx = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
      const ny = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
      const dx = cx - nx;
      const dy = cy - ny;
      return dx * dx + dy * dy <= r * r;
    }

    emitHud() {
      if (!this.cb.onHud) return;
      this.cb.onHud({
        levelNum: this.level ? this.level.num : 1,
        levelName: this.level ? this.level.name : '',
        totalCoins: window.GameStorage.getTotalCoins(),
        levelCoins: this.coins.map(c => c.collected),
        hp: this.player.hp,
        maxHp: this.player.maxHp,
        keys: this.player.keys,
        boss: this.boss && this.boss.activated && !this.boss.defeated
          ? { hp: this.boss.hp, maxHp: this.boss.maxHp }
          : null
      });
    }

    // ==================== RENDERING ====================
    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.scale, this.scale);

      if (this.mode === 'menu') {
        this.renderMenuBackdrop(ctx);
        ctx.restore();
        return;
      }

      const theme = this.level ? this.level.theme : 'sunny';
      this.renderBackground(ctx, theme);

      // Camera transform + screen shake
      const sx = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
      const sy = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
      ctx.save();
      ctx.translate(-Math.round(this.camX) + sx, sy);

      // Background ship decorations (masts, sails, palms, cave arches, lanterns)
      for (const d of this.decor) {
        this.renderDecor(ctx, d, theme);
      }

      // Checkpoints
      for (const cp of this.checkpoints) {
        this.renderCheckpoint(ctx, cp);
      }

      // Ropes
      for (const r of this.ropes) {
        window.Art.drawRope(ctx, r, theme, this.time);
      }

      // Platforms
      for (const plat of this.platforms) {
        window.Art.drawPlatform(ctx, plat, theme, this.time);
      }

      // Capstans
      for (const cap of this.capstans) {
        const dx = Math.abs(this.player.x + this.player.w / 2 - cap.x);
        const dy = Math.abs(this.player.y + this.player.h - cap.y);
        window.Art.drawCapstan(ctx, cap, this.time, dx < 68 && dy < 42, this.player.pushingCapstan === cap);
      }

      // Doors & Gates
      for (const d of this.doors) {
        const dist = Math.hypot((this.player.x + this.player.w / 2) - (d.x + d.w / 2), (this.player.y + this.player.h / 2) - (d.y + d.h / 2));
        window.Art.drawDoor(ctx, d, dist < 76, this.player.keys > 0, this.time);
      }

      // Keys & Coins
      for (const k of this.keys) window.Art.drawKey(ctx, k, this.time);
      for (const c of this.coins) window.Art.drawCoin(ctx, c, this.time);

      // Subtle visual lintel post above closed gates/doors
    for (const d of this.doors) {
      if (d.open || d.opening) continue;
      ctx.save();
      ctx.fillStyle = d.kind === 'gate' ? '#362317' : '#4a2b14';
      ctx.strokeStyle = '#1b0d05';
      ctx.lineWidth = 2;
      ctx.fillRect(d.x - 3, d.y - 220, d.w + 6, 222);
      ctx.strokeRect(d.x - 3, d.y - 220, d.w + 6, 222);
      ctx.restore();
    }
      if (this.exit) {
        window.Art.drawExit(ctx, this.exit, this.getLevelCoinCount() >= 5, this.time);
      }
      if (this.chest) {
        const dist = Math.hypot(this.player.x + this.player.w / 2 - this.chest.x, this.player.y + this.player.h / 2 - (this.chest.y - 24));
        window.Art.drawTreasureChest(ctx, this.chest, this.time, dist < 85 && (!this.boss || this.boss.defeated));
      }

      // Traps, barrels, falling crates, ghosts, boss
      for (const t of this.traps) window.Art.drawTrap(ctx, t, this.time);
      for (const b of this.barrels) window.Art.drawBarrel(ctx, b);
      for (const b of this.bossBarrels) window.Art.drawBarrel(ctx, b);
      for (const fc of this.fallingCrates) window.Art.drawFallingCrate(ctx, fc);
      for (const g of this.ghosts) window.Art.drawGhost(ctx, g, this.time);
      if (this.boss) window.Art.drawBoss(ctx, this.boss, this.time);

      // Hero Pirate
      window.Art.drawPirate(ctx, this.player, this.time);

      // Particles & Floating Texts
      for (const pt of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      for (const fl of this.floats) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, fl.life / 0.5);
        ctx.font = 'bold 15px Trebuchet MS, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#1b0f05';
        ctx.fillText(fl.text, fl.x + 1, fl.y + 1);
        ctx.fillStyle = fl.color;
        ctx.fillText(fl.text, fl.x, fl.y);
        ctx.restore();
      }

      // Subtle compass hint pointing to nearest uncollected coin if standing near exit without 5 coins
      const uncollected = this.coins.filter(c => !c.collected);
      if (uncollected.length > 0 && uncollected.length < 5) {
        const target = uncollected.reduce((best, c) =>
          Math.abs(c.x - this.player.x) < Math.abs(best.x - this.player.x) ? c : best
        );
        const dir = target.x < this.player.x ? -1 : 1;
        const ax = this.player.x + this.player.w / 2 + dir * 32;
        const ay = this.player.y - 24;
        ctx.save();
        ctx.fillStyle = 'rgba(255, 212, 71, 0.85)';
        ctx.beginPath();
        ctx.moveTo(ax + dir * 8, ay);
        ctx.lineTo(ax - dir * 5, ay - 6);
        ctx.lineTo(ax - dir * 5, ay + 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.restore(); // end world camera

      // Animated Foreground Ocean Waves
      this.renderOcean(ctx, theme, this.level ? this.level.waterY : 625);

      // Weather overlays (storm rain, wind streaks, ghost fog, lightning flash)
      if (this.level && this.level.rain) {
        ctx.save();
        ctx.strokeStyle = 'rgba(190, 225, 255, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (const d of this.rainDrops) {
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - 6, d.y + d.len);
        }
        ctx.stroke();
        ctx.restore();
      }

      if (this.level && this.level.wind) {
        ctx.save();
        ctx.strokeStyle = 'rgba(220, 240, 255, 0.22)';
        ctx.lineWidth = 2;
        const wdir = this.windForce >= 0 ? 1 : -1;
        for (let i = 0; i < 6; i++) {
          const wx = ((this.time * 280 * wdir + i * 240) % (this.viewW + 200) + (this.viewW + 200)) % (this.viewW + 200) - 100;
          const wy = 140 + i * 72;
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.lineTo(wx + 80 * wdir, wy + 5);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (theme === 'ghost') {
        const fog = ctx.createLinearGradient(0, 420, 0, WORLD_H);
        fog.addColorStop(0, 'rgba(30, 110, 96, 0)');
        fog.addColorStop(1, 'rgba(30, 130, 110, 0.34)');
        ctx.fillStyle = fog;
        ctx.fillRect(0, 420, this.viewW, WORLD_H - 420);
      }

      if (this.lightningAlpha > 0) {
        ctx.fillStyle = `rgba(235, 245, 255, ${this.lightningAlpha * 0.55})`;
        ctx.fillRect(0, 0, this.viewW, WORLD_H);
      }

      ctx.restore();
    }

    renderBackground(ctx, theme) {
      const grad = ctx.createLinearGradient(0, 0, 0, WORLD_H);
      if (theme === 'sunny') {
        grad.addColorStop(0, '#2d8bd6');
        grad.addColorStop(0.55, '#72c5f0');
        grad.addColorStop(1, '#d8f1fa');
      } else if (theme === 'storm') {
        grad.addColorStop(0, '#16202e');
        grad.addColorStop(0.55, '#2b3b4f');
        grad.addColorStop(1, '#4a6173');
      } else if (theme === 'cargo') {
        grad.addColorStop(0, '#21130b');
        grad.addColorStop(0.55, '#3b2313');
        grad.addColorStop(1, '#1c1008');
      } else if (theme === 'ghost') {
        grad.addColorStop(0, '#0a1c22');
        grad.addColorStop(0.55, '#173c42');
        grad.addColorStop(1, '#275954');
      } else {
        // Golden hour island
        grad.addColorStop(0, '#3a669c');
        grad.addColorStop(0.45, '#e89852');
        grad.addColorStop(0.8, '#f7d188');
        grad.addColorStop(1, '#85b7c7');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.viewW, WORLD_H);

      if (theme === 'cargo') {
        // Dark timber hull planks + portholes
        ctx.strokeStyle = 'rgba(0,0,0,0.28)';
        ctx.lineWidth = 2;
        for (let y = 60; y < WORLD_H; y += 52) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(this.viewW, y);
          ctx.stroke();
        }
        // Vertical beams
        const off = -(this.camX * 0.25) % 240;
        ctx.fillStyle = 'rgba(28, 15, 7, 0.55)';
        for (let bx = off; bx < this.viewW + 240; bx += 240) {
          ctx.fillRect(bx, 0, 26, WORLD_H);
          // Round brass porthole
          ctx.save();
          ctx.fillStyle = '#183f5e';
          ctx.strokeStyle = '#9c733a';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(bx + 120, 210, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        return;
      }

      // Sun or Eerie Moon
      if (theme === 'sunny' || theme === 'island') {
        const sunX = this.viewW * 0.78;
        const sunY = theme === 'island' ? 195 : 120;
        const sg = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 120);
        sg.addColorStop(0, 'rgba(255, 252, 210, 0.95)');
        sg.addColorStop(0.4, 'rgba(255, 224, 120, 0.38)');
        sg.addColorStop(1, 'rgba(255, 224, 120, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sunX, sunY, 120, 0, Math.PI * 2);
        ctx.fill();
      } else if (theme === 'ghost') {
        const mx = this.viewW * 0.75;
        const my = 125;
        const mg = ctx.createRadialGradient(mx, my, 10, mx, my, 110);
        mg.addColorStop(0, 'rgba(205, 255, 240, 0.92)');
        mg.addColorStop(0.45, 'rgba(92, 240, 200, 0.25)');
        mg.addColorStop(1, 'rgba(92, 240, 200, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, 110, 0, Math.PI * 2);
        ctx.fill();
      }

      // Distant parallax clouds
      for (const c of this.clouds) {
        const cx = ((c.x - this.camX * 0.12) % (this.viewW + 260) + (this.viewW + 260)) % (this.viewW + 260) - 130;
        ctx.fillStyle = theme === 'storm' ? 'rgba(30, 40, 56, 0.72)'
          : theme === 'ghost' ? 'rgba(80, 145, 138, 0.26)'
          : theme === 'island' ? 'rgba(255, 226, 178, 0.65)'
          : 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.ellipse(cx, c.y, c.w * 0.5, 22, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - c.w * 0.25, c.y + 8, c.w * 0.3, 16, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + c.w * 0.25, c.y + 6, c.w * 0.32, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Distant seagulls on bright/island themes
      if (theme === 'sunny' || theme === 'island') {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
        ctx.lineWidth = 2.2;
        for (const g of this.gulls) {
          const flap = Math.sin(this.time * 5.2 + g.phase) * 6;
          ctx.beginPath();
          ctx.moveTo(g.x - 10, g.y + flap);
          ctx.quadraticCurveTo(g.x - 4, g.y - 4, g.x, g.y);
          ctx.quadraticCurveTo(g.x + 4, g.y - 4, g.x + 10, g.y + flap);
          ctx.stroke();
        }
      }

      // Distant island silhouette for Level 5
      if (theme === 'island') {
        const ix = this.viewW * 0.22 - this.camX * 0.08;
        ctx.fillStyle = '#2d5956';
        ctx.beginPath();
        ctx.moveTo(ix - 200, 620);
        ctx.quadraticCurveTo(ix - 20, 320, ix + 180, 620);
        ctx.fill();
      }
    }

    renderDecor(ctx, d, theme) {
      ctx.save();
      if (d.kind === 'mast') {
        const ghost = d.ghost || theme === 'ghost';
        ctx.fillStyle = ghost ? '#2a423e' : '#573419';
        ctx.strokeStyle = '#1b0f06';
        ctx.lineWidth = 2;
        ctx.fillRect(d.x - 12, d.y - d.h, 24, d.h);
        ctx.strokeRect(d.x - 12, d.y - d.h, 24, d.h);

        // Yardarm & billowing sail
        const sy = d.y - d.h * 0.68;
        ctx.fillRect(d.x - 115, sy - 6, 230, 12);
        const billow = Math.sin(this.time * 2.1 + d.x * 0.01) * 14;
        ctx.fillStyle = ghost ? 'rgba(130, 210, 195, 0.42)' : (theme === 'storm' ? '#c8c0b4' : '#f4ead2');
        ctx.strokeStyle = ghost ? '#3e7a70' : '#8a7452';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(d.x - 95, sy + 6);
        ctx.lineTo(d.x + 95, sy + 6);
        ctx.quadraticCurveTo(d.x + 110 + billow, sy + 72, d.x + 88, sy + 140);
        ctx.quadraticCurveTo(d.x, sy + 124, d.x - 88, sy + 140);
        ctx.quadraticCurveTo(d.x - 75 + billow * 0.6, sy + 72, d.x - 95, sy + 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Pirate flag waving atop mast
        if (d.flag) {
          const fy = d.y - d.h;
          const wave = Math.sin(this.time * 6 + d.x) * 6;
          ctx.fillStyle = ghost ? '#225954' : '#1f1b19';
          ctx.beginPath();
          ctx.moveTo(d.x + 8, fy);
          ctx.quadraticCurveTo(d.x + 42, fy - 4 + wave, d.x + 74, fy + 6 - wave * 0.6);
          ctx.lineTo(d.x + 62, fy + 22 - wave * 0.5);
          ctx.lineTo(d.x + 74, fy + 38 - wave * 0.6);
          ctx.quadraticCurveTo(d.x + 38, fy + 34 + wave, d.x + 8, fy + 36);
          ctx.closePath();
          ctx.fill();
          // Tiny skull icon
          ctx.fillStyle = ghost ? '#9effea' : '#f5ebd6';
          ctx.beginPath();
          ctx.arc(d.x + 36, fy + 18 + wave * 0.2, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (d.kind === 'cannon') {
        ctx.fillStyle = '#333638';
        ctx.fillRect(d.x - 18, d.y - 26, 40, 16);
        ctx.fillStyle = '#5e3819';
        ctx.fillRect(d.x - 22, d.y - 12, 34, 12);
        ctx.fillStyle = '#241509';
        ctx.beginPath();
        ctx.arc(d.x - 12, d.y - 4, 6, 0, Math.PI * 2);
        ctx.arc(d.x + 6, d.y - 4, 6, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.kind === 'barrelStack') {
        ctx.fillStyle = '#6e401e';
        ctx.strokeStyle = '#241206';
        ctx.lineWidth = 2;
        [[0, -18], [26, -18], [13, -44]].forEach(([ox, oy]) => {
          ctx.beginPath();
          ctx.arc(d.x + ox, d.y + oy, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      } else if (d.kind === 'chestProp') {
        ctx.fillStyle = '#754119';
        ctx.strokeStyle = '#d4a448';
        ctx.lineWidth = 2;
        ctx.fillRect(d.x - 22, d.y - 28, 44, 28);
        ctx.strokeRect(d.x - 22, d.y - 28, 44, 28);
      } else if (d.kind === 'lantern') {
        const sway = Math.sin(this.time * 2.2 + d.x * 0.01) * 5;
        const lx = d.x + sway;
        const ly = d.y;
        const ghost = d.ghost;
        const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, 92);
        g.addColorStop(0, ghost ? 'rgba(92, 255, 220, 0.5)' : 'rgba(255, 210, 100, 0.42)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lx, ly, 92, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#332e28';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(d.x, 0);
        ctx.lineTo(lx, ly - 12);
        ctx.stroke();
        ctx.fillStyle = ghost ? '#80ffe8' : '#ffe078';
        ctx.fillRect(lx - 8, ly - 10, 16, 20);
        ctx.strokeRect(lx - 8, ly - 10, 16, 20);
      } else if (d.kind === 'palm') {
        // Tropical palm tree
        ctx.strokeStyle = '#6e4924';
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.quadraticCurveTo(d.x + 22, d.y - 90, d.x + 6, d.y - 175);
        ctx.stroke();
        const tx = d.x + 6;
        const ty = d.y - 175;
        ctx.fillStyle = '#3e8f41';
        for (let i = 0; i < 6; i++) {
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(-2.4 + i * 0.92 + Math.sin(this.time * 1.8 + i) * 0.05);
          ctx.beginPath();
          ctx.ellipse(36, 0, 42, 11, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (d.kind === 'caveArch') {
        ctx.fillStyle = 'rgba(26, 20, 22, 0.78)';
        ctx.fillRect(d.x, 120, d.w, d.y - 120);
        ctx.fillStyle = 'rgba(70, 56, 48, 0.55)';
        ctx.fillRect(d.x - 18, 90, 46, d.y - 90);
        ctx.fillRect(d.x - 18, 90, d.w + 40, 68);
      } else if (d.kind === 'sign') {
        ctx.fillStyle = '#5c381a';
        ctx.fillRect(d.x - 4, d.y - 54, 8, 54);
        ctx.fillStyle = '#d8bc82';
        ctx.strokeStyle = '#3d240f';
        ctx.lineWidth = 2;
        ctx.fillRect(d.x - 66, d.y - 74, 132, 26);
        ctx.strokeRect(d.x - 66, d.y - 74, 132, 26);
        ctx.fillStyle = '#2d180a';
        ctx.font = 'bold 11px Trebuchet MS, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(d.text, d.x, d.y - 57);
      }
      ctx.restore();
    }

    renderCheckpoint(ctx, cp) {
      ctx.save();
      ctx.fillStyle = '#4a2d15';
      ctx.fillRect(cp.x - 3, cp.y - 60, 6, 60);
      ctx.fillStyle = cp.activated ? '#57f29d' : '#d9a44a';
      ctx.beginPath();
      ctx.moveTo(cp.x + 3, cp.y - 60);
      ctx.lineTo(cp.x + 32, cp.y - 48);
      ctx.lineTo(cp.x + 3, cp.y - 36);
      ctx.closePath();
      ctx.fill();
      if (cp.activated) {
        ctx.fillStyle = 'rgba(87, 242, 157, 0.35)';
        ctx.beginPath();
        ctx.arc(cp.x + 12, cp.y - 48, 22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    renderOcean(ctx, theme, waterY) {
      ctx.save();
      const colors = theme === 'ghost'
        ? ['rgba(24, 92, 86, 0.72)', 'rgba(12, 54, 52, 0.92)']
        : theme === 'storm'
        ? ['rgba(28, 62, 88, 0.82)', 'rgba(12, 32, 50, 0.96)']
        : theme === 'cargo'
        ? ['rgba(22, 42, 54, 0.85)', 'rgba(10, 22, 30, 0.96)']
        : ['rgba(28, 128, 176, 0.75)', 'rgba(12, 68, 108, 0.92)'];

      for (let layer = 0; layer < 2; layer++) {
        ctx.fillStyle = colors[layer];
        ctx.beginPath();
        ctx.moveTo(0, WORLD_H);
        const amp = theme === 'storm' ? (layer === 0 ? 14 : 18) : (layer === 0 ? 8 : 11);
        const freq = layer === 0 ? 0.014 : 0.018;
        const speed = layer === 0 ? 2.4 : 3.2;
        for (let x = 0; x <= this.viewW + 30; x += 24) {
          const y = waterY + layer * 18 + Math.sin(x * freq + this.time * speed + this.camX * 0.01) * amp;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(this.viewW, WORLD_H);
        ctx.closePath();
        ctx.fill();

        // White foam crest on top wave
        if (layer === 0 && theme !== 'cargo') {
          ctx.strokeStyle = theme === 'ghost' ? 'rgba(130, 255, 225, 0.45)' : 'rgba(235, 250, 255, 0.55)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let x = 0; x <= this.viewW + 30; x += 24) {
            const y = waterY + Math.sin(x * freq + this.time * speed + this.camX * 0.01) * amp;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Live animated galleon scene behind Main Menu!
    renderMenuBackdrop(ctx) {
      this.renderBackground(ctx, 'sunny');

      // Rocking pirate galleon silhouette on rolling ocean
      const shipX = this.viewW * 0.5;
      const shipY = 535 + Math.sin(this.time * 1.4) * 8;
      const tilt = Math.sin(this.time * 1.1) * 0.032;

      ctx.save();
      ctx.translate(shipX, shipY);
      ctx.rotate(tilt);

      // Masts & sails
      this.renderDecor(ctx, { kind: 'mast', x: -130, y: -35, h: 310, flag: true }, 'sunny');
      this.renderDecor(ctx, { kind: 'mast', x: 100, y: -35, h: 360, flag: true }, 'sunny');

      // Wooden Galleon Hull
      const hullGrad = ctx.createLinearGradient(-280, -60, -280, 90);
      hullGrad.addColorStop(0, '#8c5324');
      hullGrad.addColorStop(1, '#3e210b');
      ctx.fillStyle = hullGrad;
      ctx.strokeStyle = '#1f1005';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-290, -45);
      ctx.lineTo(-190, -45);
      ctx.lineTo(-165, -20);
      ctx.lineTo(145, -20);
      ctx.lineTo(220, -65);
      ctx.lineTo(310, -85);
      ctx.lineTo(255, 75);
      ctx.lineTo(-220, 75);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gold trim & cannon ports
      ctx.strokeStyle = '#ffd447';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-245, 5);
      ctx.lineTo(265, -18);
      ctx.stroke();

      ctx.fillStyle = '#1f130a';
      for (let px = -140; px <= 140; px += 58) {
        ctx.fillRect(px, 24, 18, 16);
      }

      // Capstan & happy pirate waving on deck!
      window.Art.drawCapstan(ctx, { x: -30, y: -20, progress: 0.45, angle: this.time * 0.9, done: false, theme: 'sunny' }, this.time, false, false);
      window.Art.drawPirate(ctx, { x: 40, y: -74, w: 32, h: 54, facing: 1, onGround: true, invuln: 0, anim: 'idle', animTime: this.time }, this.time);

      ctx.restore();

      // Sparkling ocean waves
      this.renderOcean(ctx, 'sunny', 595);
    }
  }

  window.GameEngine = GameEngine;
})();
