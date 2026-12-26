// Persistent save system using localStorage
(function () {
  const SAVE_KEY = 'galleon_capstan_save_v1';

  const DEFAULT_STATE = {
    unlockedLevel: 1,
    completedLevels: [],
    collectedCoins: [], // Array of unique coin IDs (1..25)
    bestTimes: {},      // { "1": seconds, ... }
    settings: {
      volume: 0.7,
      sfx: true,
      music: true,
      touch: 'auto'     // 'auto' | 'on' | 'off'
    }
  };

  function cloneDefault() {
    return {
      unlockedLevel: 1,
      completedLevels: [],
      collectedCoins: [],
      bestTimes: {},
      settings: { ...DEFAULT_STATE.settings }
    };
  }

  let state = cloneDefault();

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return state;
      const parsed = JSON.parse(raw);
      state = {
        unlockedLevel: Math.min(5, Math.max(1, Number(parsed.unlockedLevel) || 1)),
        completedLevels: Array.isArray(parsed.completedLevels)
          ? [...new Set(parsed.completedLevels.map(Number).filter(n => n >= 1 && n <= 5))]
          : [],
        collectedCoins: Array.isArray(parsed.collectedCoins)
          ? [...new Set(parsed.collectedCoins.map(Number).filter(n => n >= 1 && n <= 25))]
          : [],
        bestTimes: parsed.bestTimes && typeof parsed.bestTimes === 'object' ? { ...parsed.bestTimes } : {},
        settings: {
          volume: typeof parsed.settings?.volume === 'number' ? Math.max(0, Math.min(1, parsed.settings.volume)) : 0.7,
          sfx: parsed.settings?.sfx !== false,
          music: parsed.settings?.music !== false,
          touch: ['auto', 'on', 'off'].includes(parsed.settings?.touch) ? parsed.settings.touch : 'auto'
        }
      };
    } catch (_) {
      state = cloneDefault();
    }
    return state;
  }

  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota or private mode errors gracefully
    }
  }

  function resetProgress() {
    const keepSettings = { ...state.settings };
    state = cloneDefault();
    state.settings = keepSettings;
    save();
    return state;
  }

  function collectCoin(coinId) {
    const id = Number(coinId);
    if (id < 1 || id > 25) return false;
    if (!state.collectedCoins.includes(id)) {
      state.collectedCoins.push(id);
      state.collectedCoins.sort((a, b) => a - b);
      save();
      return true;
    }
    return false;
  }

  function hasCoin(coinId) {
    return state.collectedCoins.includes(Number(coinId));
  }

  function countLevelCoins(levelNum) {
    const start = (levelNum - 1) * 5 + 1;
    const end = start + 4;
    let count = 0;
    for (let id = start; id <= end; id++) {
      if (state.collectedCoins.includes(id)) count++;
    }
    return count;
  }

  function getTotalCoins() {
    return state.collectedCoins.length;
  }

  function completeLevel(levelNum, elapsedSeconds) {
    if (!state.completedLevels.includes(levelNum)) {
      state.completedLevels.push(levelNum);
      state.completedLevels.sort((a, b) => a - b);
    }
    if (levelNum < 5 && state.unlockedLevel < levelNum + 1) {
      state.unlockedLevel = levelNum + 1;
    }
    const prev = state.bestTimes[String(levelNum)];
    if (typeof prev !== 'number' || elapsedSeconds < prev) {
      state.bestTimes[String(levelNum)] = Math.round(elapsedSeconds * 10) / 10;
    }
    save();
  }

  function updateSettings(partial) {
    state.settings = { ...state.settings, ...partial };
    save();
  }

  load();

  window.GameStorage = {
    getState: () => state,
    load,
    save,
    resetProgress,
    collectCoin,
    hasCoin,
    countLevelCoins,
    getTotalCoins,
    completeLevel,
    updateSettings
  };
})();
