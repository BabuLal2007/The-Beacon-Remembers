import Phaser from 'phaser';
import { GAME_CONFIG } from './config/gameConfig.js';
import { BootScene } from './scenes/BootScene.js';
import { PreloaderScene } from './scenes/PreloaderScene.js';
import { MainMenuScene } from './scenes/MainMenuScene.js';
import { ChapterSelectScene } from './scenes/ChapterSelectScene.js';
import { GameplayScene } from './scenes/GameplayScene.js';
import { PauseScene } from './scenes/PauseScene.js';
import { EndingScene } from './scenes/EndingScene.js';
import { gameState } from './systems/GameStateManager.js';
import { inputManager } from './systems/InputManager.js';
import { audioManager } from './systems/AudioManager.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: GAME_CONFIG.WIDTH,
  height: GAME_CONFIG.HEIGHT,
  backgroundColor: '#09111a',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: GAME_CONFIG.GRAVITY_Y },
      debug: false
    }
  },
  scene: [
    BootScene,
    PreloaderScene,
    MainMenuScene,
    ChapterSelectScene,
    GameplayScene,
    PauseScene,
    EndingScene
  ]
};

const game = new Phaser.Game(config);

// Expose a read-only diagnostic handle for QA automation. Gameplay logic does not depend on it.
if (typeof window !== 'undefined') {
  window.__BEACON_GAME__ = game;
  window.__BEACON_STATE__ = gameState;
  window.__BEACON_INPUT__ = inputManager;
  window.__BEACON_AUDIO__ = audioManager;
}

export default game;
