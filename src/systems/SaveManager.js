import { DEFAULT_SETTINGS, GAME_CONFIG } from '../config/gameConfig.js';

function getStorage() {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

export class SaveManager {
  static loadSettings() {
    const storage = getStorage();
    if (!storage) return { ...DEFAULT_SETTINGS };
    try {
      const raw = storage.getItem(GAME_CONFIG.SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_SETTINGS, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  static saveSettings(settings) {
    const storage = getStorage();
    if (!storage) return false;
    try {
      storage.setItem(GAME_CONFIG.SETTINGS_KEY, JSON.stringify({ ...DEFAULT_SETTINGS, ...settings }));
      return true;
    } catch {
      return false;
    }
  }

  static hasSave() {
    const storage = getStorage();
    if (!storage) return false;
    try {
      const raw = storage.getItem(GAME_CONFIG.STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(parsed && parsed.version === GAME_CONFIG.VERSION && parsed.currentChapter >= 1);
    } catch {
      return false;
    }
  }

  static loadGame() {
    const storage = getStorage();
    if (!storage) return null;
    try {
      const raw = storage.getItem(GAME_CONFIG.STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || parsed.version !== GAME_CONFIG.VERSION) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  static saveGame(state) {
    const storage = getStorage();
    if (!storage) return false;
    try {
      const payload = {
        ...state,
        version: GAME_CONFIG.VERSION,
        savedAt: new Date().toISOString()
      };
      storage.setItem(GAME_CONFIG.STORAGE_KEY, JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }

  static clearSave() {
    const storage = getStorage();
    if (!storage) return false;
    try {
      storage.removeItem(GAME_CONFIG.STORAGE_KEY);
      return true;
    } catch {
      return false;
    }
  }
}
