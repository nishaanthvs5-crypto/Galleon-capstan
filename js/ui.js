// UI Controller for Galleon Capstan: The Lost Pirate Treasure
(function () {
  const $ = id => document.getElementById(id);

  const screens = {
    menu: $('screen-menu'),
    levels: $('screen-levels'),
    instructions: $('screen-instructions'),
    settings: $('screen-settings'),
    exit: $('screen-exit'),
    pause: $('screen-pause'),
    victory: $('screen-victory'),
    gameover: $('screen-gameover')
  };

  const hud = $('hud');
  const touchControls = $('touch-controls');
  const toastEl = $('hud-toast');
  let toastTimer = null;

  function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.add('hidden'));
    if (name && screens[name]) screens[name].classList.remove('hidden');

    const playing = !name;
    hud.classList.toggle('hidden', !playing);
    updateTouchVisibility(playing);
  }

  function isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }

  function updateTouchVisibility(playing) {
    const mode = window.GameStorage.getState().settings.touch;
    const show = playing && (mode === 'on' || (mode === 'auto' && isTouchDevice()));
    touchControls.classList.toggle('hidden', !show);
  }

  function showToast(msg, duration = 2.4) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), duration * 1000);
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r < 10 ? '0' : ''}${r}`;
  }

  function refreshMenuProgress() {
    const st = window.GameStorage.getState();
    const total = window.GameStorage.getTotalCoins();
    const doneCount = st.completedLevels.length;
    $('menu-progress-text').textContent = `COINS: ${total} / 25 · ${doneCount} / 5 LEVELS`;
  }

  function renderLevelsGrid() {
    const st = window.GameStorage.getState();
    const grid = $('levels-grid');
    grid.innerHTML = '';
    $('levels-total-progress').textContent = `Total Treasure: ${window.GameStorage.getTotalCoins()} / 25 Coins`;

    window.GAME_LEVELS.forEach(lvl => {
      const unlocked = lvl.num <= st.unlockedLevel;
      const done = st.completedLevels.includes(lvl.num);
      const count = window.GameStorage.countLevelCoins(lvl.num);

      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `level-tile${unlocked ? '' : ' locked'}${done ? ' completed' : ''}`;
      tile.disabled = !unlocked;

      const startId = (lvl.num - 1) * 5 + 1;
      let pips = '';
      for (let i = 0; i < 5; i++) {
        pips += `<span class="coin-pip${window.GameStorage.hasCoin(startId + i) ? ' collected' : ''}"></span>`;
      }

      tile.innerHTML = `
        <div class="level-tile-top">
          <span>LEVEL ${lvl.num}</span>
          <span>${done ? '✓ DONE' : unlocked ? 'UNLOCKED' : '🔒 LOCKED'}</span>
        </div>
        <div class="level-tile-title">${lvl.name}</div>
        <div class="level-tile-desc">${lvl.shortDesc}</div>
        <div class="level-tile-coins">
          ${pips}
          <span class="label">${count}/5</span>
        </div>
      `;

      if (unlocked) {
        tile.addEventListener('click', () => {
          if (window.Sound) window.Sound.playClick();
          startLevel(lvl.num);
        });
      }
      grid.appendChild(tile);
    });
  }

  function syncSettingsUI() {
    const s = window.GameStorage.getState().settings;
    const pct = Math.round(s.volume * 100);
    $('setting-volume').value = pct;
    $('setting-volume-val').textContent = `${pct}%`;
    $('setting-sfx').checked = s.sfx;
    $('setting-music').checked = s.music;
    $('setting-touch').value = s.touch;
    $('btn-mute-hud').textContent = (s.volume <= 0.01 || (!s.sfx && !s.music)) ? '🔇' : '🔊';
  }

  function updateHud(data) {
    $('hud-coins').textContent = `COINS: ${data.totalCoins} / 25`;
    $('hud-level').textContent = `LEVEL ${data.levelNum} · ${data.levelName}`;

    // Level coin pips
    const pipWrap = $('hud-level-coins');
    const pips = pipWrap.querySelectorAll('.coin-pip');
    data.levelCoins.forEach((got, i) => {
      if (pips[i]) pips[i].classList.toggle('collected', got);
    });

    // Keys
    const keyPill = $('hud-key-pill');
    if (data.keys > 0) {
      keyPill.classList.remove('hidden');
      $('hud-keys').textContent = String(data.keys);
    } else {
      keyPill.classList.add('hidden');
    }

    // Hearts & bar
    const heartsEl = $('hud-hearts');
    let heartsHtml = '';
    for (let i = 0; i < data.maxHp; i++) {
      heartsHtml += `<span class="${i < data.hp ? 'heart-on' : 'heart-off'}">♥</span>`;
    }
    heartsEl.innerHTML = heartsHtml;
    $('hud-health-fill').style.width = `${Math.max(0, (data.hp / data.maxHp) * 100)}%`;

    // Boss bar
    const bossWrap = $('boss-bar-wrap');
    if (data.boss) {
      bossWrap.classList.remove('hidden');
      $('boss-bar-fill').style.width = `${Math.max(0, (data.boss.hp / data.boss.maxHp) * 100)}%`;
    } else {
      bossWrap.classList.add('hidden');
    }
  }

  function showVictory(info) {
    const isFinal = info.level.num === 5;
    const allCoins = info.totalCoins >= 25;
    const st = window.GameStorage.getState();

    $('victory-banner').textContent = isFinal && allCoins
      ? '👑 LEGENDARY PIRATE VICTORY! 👑'
      : `★ LEVEL ${info.level.num} COMPLETE ★`;

    $('victory-title').textContent = isFinal
      ? 'TREASURE CLAIMED!'
      : 'CONGRATULATIONS!';

    $('victory-subtitle').textContent = isFinal
      ? (allCoins
          ? 'You conquered all 5 levels, defeated Captain Blacktide, and recovered all 25 golden coins!'
          : `You opened the legendary chest! (${info.totalCoins}/25 coins found across the voyage)`)
      : `You mastered ${info.level.name} and unlocked Level ${info.level.num + 1}!`;

    $('victory-level-coins').textContent = `${info.levelCoins} / 5`;
    $('victory-total-coins').textContent = `${info.totalCoins} / 25`;
    $('victory-time').textContent = formatTime(info.elapsed);

    const row = $('victory-status-row');
    row.innerHTML = '';
    for (let n = 1; n <= 5; n++) {
      const done = st.completedLevels.includes(n);
      const badge = document.createElement('div');
      badge.className = `v-lvl-badge${done ? ' done' : ''}`;
      badge.textContent = `LV ${n} ${done ? '✓' : '·'} ${window.GameStorage.countLevelCoins(n)}/5`;
      row.appendChild(badge);
    }

    const nextBtn = $('btn-victory-next');
    if (isFinal) {
      nextBtn.textContent = '↻ PLAY AGAIN (LV 1)';
      nextBtn.dataset.targetLevel = '1';
    } else {
      nextBtn.textContent = `NEXT LEVEL (${info.level.num + 1}) →`;
      nextBtn.dataset.targetLevel = String(info.level.num + 1);
    }

    showScreen('victory');
  }

  function showGameOver(info) {
    $('gameover-reason').textContent = info.reason || 'The ocean claimed your strength, matey.';
    $('gameover-level-coins').textContent = `${info.levelCoins} / 5`;
    $('gameover-total-coins').textContent = `${info.totalCoins} / 25`;
    showScreen('gameover');
  }

  const canvas = $('game-canvas');
  const engine = new window.GameEngine(canvas, {
    onHud: updateHud,
    onToast: showToast,
    onPause: lvl => {
      $('pause-level-label').textContent = `Level ${lvl.num} · ${lvl.name}`;
      showScreen('pause');
    },
    onResume: () => showScreen(null),
    onMenu: () => {
      refreshMenuProgress();
      showScreen('menu');
    },
    onVictory: showVictory,
    onGameOver: showGameOver
  });

  function startLevel(num) {
    if (window.Sound) window.Sound.init();
    showScreen(null);
    engine.loadLevel(num);
  }

  // ==================== BUTTON BINDINGS ====================
  $('btn-play').addEventListener('click', () => {
    if (window.Sound) { window.Sound.init(); window.Sound.playClick(); }
    // Continue from highest unlocked uncompleted level (or Level 1)
    const st = window.GameStorage.getState();
    let target = st.unlockedLevel;
    if (st.completedLevels.length === 5) target = 1;
    startLevel(target);
  });

  $('btn-levels').addEventListener('click', () => {
    if (window.Sound) { window.Sound.init(); window.Sound.playClick(); }
    renderLevelsGrid();
    showScreen('levels');
  });

  $('btn-levels-back').addEventListener('click', () => {
    if (window.Sound) window.Sound.playClick();
    refreshMenuProgress();
    showScreen('menu');
  });

  $('btn-instructions').addEventListener('click', () => {
    if (window.Sound) { window.Sound.init(); window.Sound.playClick(); }
    showScreen('instructions');
  });

  $('btn-inst-back').addEventListener('click', () => {
    if (window.Sound) window.Sound.playClick();
    showScreen('menu');
  });

  $('btn-settings').addEventListener('click', () => {
    if (window.Sound) { window.Sound.init(); window.Sound.playClick(); }
    syncSettingsUI();
    showScreen('settings');
  });

  $('btn-settings-back').addEventListener('click', () => {
    if (window.Sound) window.Sound.playClick();
    showScreen('menu');
  });

  $('btn-exit').addEventListener('click', () => {
    if (window.Sound) window.Sound.playClick();
    showScreen('exit');
  });

  $('btn-exit-return').addEventListener('click', () => {
    if (window.Sound) window.Sound.playClick();
    refreshMenuProgress();
    showScreen('menu');
  });

  // Pause & HUD buttons
  $('btn-pause').addEventListener('click', () => {
    if (window.Sound) window.Sound.playClick();
    engine.pause();
  });

  $('btn-mute-hud').addEventListener('click', () => {
    if (window.Sound) window.Sound.init();
    const s = window.GameStorage.getState().settings;
    const anyOn = s.sfx || s.music;
    window.GameStorage.updateSettings({ sfx: !anyOn, music: !anyOn });
    if (window.Sound) window.Sound.syncSettings();
    syncSettingsUI();
  });

  $('btn-resume').addEventListener('click', () => {
    if (window.Sound) window.Sound.playClick();
    engine.resume();
  });

  $('btn-pause-restart').addEventListener('click', () => {
    if (window.Sound) window.Sound.playClick();
    showScreen(null);
    engine.restartLevel();
  });

  $('btn-pause-menu').addEventListener('click', () => {
    if (window.Sound) window.Sound.playClick();
    engine.goToMenu();
  });

  // Victory buttons
  $('btn-victory-next').addEventListener('click', () => {
    if (window.Sound) window.Sound.playClick();
    const nextLvl = Number($('btn-victory-next').dataset.targetLevel) || 1;
    startLevel(nextLvl);
  });

  $('btn-victory-replay').addEventListener('click', () => {
    if (window.Sound) window.Sound.playClick();
    showScreen(null);
    engine.restartLevel();
  });

  $('btn-victory-menu').addEventListener('click', () => {
    if (window.Sound) window.Sound.playClick();
    engine.goToMenu();
  });

  // Game Over buttons
  $('btn-try-again').addEventListener('click', () => {
    if (window.Sound) window.Sound.playClick();
    showScreen(null);
    engine.restartLevel();
  });

  $('btn-go-restart').addEventListener('click', () => {
    if (window.Sound) window.Sound.playClick();
    showScreen(null);
    engine.restartLevel();
  });

  $('btn-go-menu').addEventListener('click', () => {
    if (window.Sound) window.Sound.playClick();
    engine.goToMenu();
  });

  // Settings inputs
  $('setting-volume').addEventListener('input', e => {
    const val = Number(e.target.value) / 100;
    $('setting-volume-val').textContent = `${e.target.value}%`;
    window.GameStorage.updateSettings({ volume: val });
    if (window.Sound) { window.Sound.init(); window.Sound.syncSettings(); }
    syncSettingsUI();
  });

  $('setting-sfx').addEventListener('change', e => {
    window.GameStorage.updateSettings({ sfx: e.target.checked });
    if (window.Sound) window.Sound.syncSettings();
    syncSettingsUI();
  });

  $('setting-music').addEventListener('change', e => {
    window.GameStorage.updateSettings({ music: e.target.checked });
    if (window.Sound) window.Sound.syncSettings();
    syncSettingsUI();
  });

  $('setting-touch').addEventListener('change', e => {
    window.GameStorage.updateSettings({ touch: e.target.value });
  });

  $('btn-reset-save').addEventListener('click', () => {
    if (confirm('Reset all collected coins and unlocked levels back to Level 1?')) {
      window.GameStorage.resetProgress();
      refreshMenuProgress();
      if (window.Sound) window.Sound.playClick();
      showToast('Progress reset to Level 1.', 2.0);
    }
  });

  // Mobile touch control wiring
  const bindTouch = (id, key) => {
    const el = $(id);
    if (!el) return;
    const press = e => {
      e.preventDefault();
      el.classList.add('pressed');
      engine.setTouchInput(key, true);
    };
    const release = e => {
      e.preventDefault();
      el.classList.remove('pressed');
      engine.setTouchInput(key, false);
    };
    el.addEventListener('touchstart', press, { passive: false });
    el.addEventListener('touchend', release, { passive: false });
    el.addEventListener('touchcancel', release, { passive: false });
    el.addEventListener('mousedown', press);
    el.addEventListener('mouseup', release);
    el.addEventListener('mouseleave', release);
  };

  bindTouch('touch-btn-left', 'left');
  bindTouch('touch-btn-right', 'right');
  bindTouch('touch-btn-jump', 'jump');
  bindTouch('touch-btn-interact', 'interact');

  // Initial load state
  syncSettingsUI();
  refreshMenuProgress();
  showScreen('menu');

  // Expose tiny handle for automated inspection/testing if helpful
  window.GameApp = { engine, startLevel, showScreen };
})();
