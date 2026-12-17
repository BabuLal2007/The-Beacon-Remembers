import { GAME_CONFIG } from '../config/gameConfig.js';
import { SaveManager } from './SaveManager.js';

export function createInitialGameState(startChapter = 1) {
  return {
    version: GAME_CONFIG.VERSION,
    currentChapter: startChapter,
    currentArea: null,
    spawnPoint: null,
    hasLantern: startChapter > 1,
    lanternActive: false,
    lanternCharge: GAME_CONFIG.LANTERN_MAX_CHARGE,
    unlockedChapters: Array.from({ length: startChapter }, (_, i) => i + 1),
    completedChapters: [],
    collectedMemories: [],
    reconstructedObjects: [],
    solvedPuzzles: [],
    inventory: startChapter > 1 ? ['memory_lantern'] : [],
    flags: {},
    objectiveText: 'Explore the shore and follow the strange light.'
  };
}

class GameStateManager {
  constructor() {
    this.state = createInitialGameState(1);
    this.settings = SaveManager.loadSettings();
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) {
      fn(this.state, this.settings);
    }
  }

  startNewGame() {
    this.state = createInitialGameState(1);
    SaveManager.saveGame(this.state);
    this.notify();
    return this.state;
  }

  loadSavedGame() {
    const saved = SaveManager.loadGame();
    if (!saved) return null;
    this.state = {
      ...createInitialGameState(saved.currentChapter || 1),
      ...saved
    };
    this.notify();
    return this.state;
  }

  startChapter(chapterNumber) {
    const unlocked = new Set(this.state.unlockedChapters || [1]);
    for (let i = 1; i <= chapterNumber; i++) unlocked.add(i);
    const fresh = createInitialGameState(chapterNumber);
    this.state = {
      ...fresh,
      unlockedChapters: Array.from(unlocked).sort((a, b) => a - b),
      completedChapters: this.state.completedChapters || []
    };
    SaveManager.saveGame(this.state);
    this.notify();
    return this.state;
  }

  setArea(areaId, spawnPoint = null) {
    this.state.currentArea = areaId;
    this.state.spawnPoint = spawnPoint;
    this.save();
  }

  setObjective(text) {
    this.state.objectiveText = text;
    this.notify();
    this.save();
  }

  grantLantern() {
    this.state.hasLantern = true;
    this.addItem('memory_lantern');
    this.state.lanternCharge = GAME_CONFIG.LANTERN_MAX_CHARGE;
    this.save();
  }

  addItem(itemId) {
    if (!this.state.inventory.includes(itemId)) {
      this.state.inventory.push(itemId);
      this.notify();
      this.save();
    }
  }

  hasItem(itemId) {
    return this.state.inventory.includes(itemId);
  }

  collectMemory(memoryId) {
    if (!this.state.collectedMemories.includes(memoryId)) {
      this.state.collectedMemories.push(memoryId);
      this.notify();
      this.save();
      return true;
    }
    return false;
  }

  hasMemory(memoryId) {
    return this.state.collectedMemories.includes(memoryId);
  }

  markReconstructed(id) {
    if (!this.state.reconstructedObjects.includes(id)) {
      this.state.reconstructedObjects.push(id);
      this.notify();
      this.save();
    }
  }

  isReconstructed(id) {
    return this.state.reconstructedObjects.includes(id);
  }

  solvePuzzle(puzzleId) {
    if (!this.state.solvedPuzzles.includes(puzzleId)) {
      this.state.solvedPuzzles.push(puzzleId);
      this.notify();
      this.save();
      return true;
    }
    return false;
  }

  isPuzzleSolved(puzzleId) {
    return this.state.solvedPuzzles.includes(puzzleId);
  }

  setFlag(key, value = true) {
    this.state.flags[key] = value;
    this.save();
  }

  getFlag(key) {
    return this.state.flags[key];
  }

  completeChapter(chapterNumber) {
    if (!this.state.completedChapters.includes(chapterNumber)) {
      this.state.completedChapters.push(chapterNumber);
    }
    const next = chapterNumber + 1;
    if (next <= 4 && !this.state.unlockedChapters.includes(next)) {
      this.state.unlockedChapters.push(next);
    }
    if (next <= 4) {
      this.state.currentChapter = next;
      this.state.currentArea = null;
      this.state.spawnPoint = null;
    }
    this.notify();
    this.save();
  }

  updateSettings(patch) {
    this.settings = { ...this.settings, ...patch };
    SaveManager.saveSettings(this.settings);
    this.notify();
  }

  save() {
    SaveManager.saveGame(this.state);
  }
}

export const gameState = new GameStateManager();
