import Phaser from 'phaser';
import { inputManager } from '../systems/InputManager.js';
import { gameState } from '../systems/GameStateManager.js';
import { audioManager } from '../systems/AudioManager.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    inputManager.attach();
    audioManager.bindGestureUnlock();
    audioManager.applySettings(gameState.settings);
    this.scene.start('PreloaderScene');
  }
}
