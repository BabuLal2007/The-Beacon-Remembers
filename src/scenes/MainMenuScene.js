import Phaser from 'phaser';
import { SaveManager } from '../systems/SaveManager.js';
import { gameState } from '../systems/GameStateManager.js';
import { audioManager } from '../systems/AudioManager.js';
import { TransitionManager } from '../systems/TransitionManager.js';
import { SettingsModal } from '../ui/SettingsModal.js';
import { CreditsModal } from '../ui/CreditsModal.js';
import { shouldReduceEffects } from '../config/accessibilityConfig.js';

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super('MainMenuScene');
    this.menuEl = null;
  }

  create() {
    const { width, height } = this.scale;
    const bgKey = this.textures.exists('ch4_exterior_full') ? 'ch4_exterior_full' : 'cin_opening';
    const bg = this.add.image(width / 2, height / 2, bgKey).setDisplaySize(width, height);

    // Subtle atmospheric drift on lighthouse background, unless reduced.
    if (!shouldReduceEffects(gameState.settings)) {
      this.tweens.add({
        targets: bg,
        scaleX: bg.scaleX * 1.03,
        scaleY: bg.scaleY * 1.03,
        duration: 9000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }

    this.renderOverlay();
    this.events.once('shutdown', () => this.cleanupOverlay());
    this.events.once('destroy', () => this.cleanupOverlay());
  }

  renderOverlay() {
    this.cleanupOverlay();
    const overlay = document.getElementById('ui-overlay');
    if (!overlay) return;

    const hasSave = SaveManager.hasSave();
    const saved = hasSave ? SaveManager.loadGame() : null;
    const el = document.createElement('div');
    el.className = 'menu-screen';
    el.innerHTML = `
      <div>
        <img class="menu-logo" src="./assets/ui/title_logo.png" alt="The Beacon Remembers" />
      </div>
      <div class="beacon-panel menu-nav interactive">
        ${hasSave ? `<button class="beacon-btn primary" data-action="continue">Continue (Chapter ${saved?.currentChapter || 1})</button>` : ''}
        <button class="beacon-btn ${hasSave ? '' : 'primary'}" data-action="new">New Game</button>
        <button class="beacon-btn" data-action="chapters">Chapter Selection</button>
        <button class="beacon-btn" data-action="settings">Settings</button>
        <button class="beacon-btn" data-action="credits">Credits</button>
      </div>
      <div class="menu-footer">
        <span>v1.0.0 &bull; Atmospheric 2D Mystery Adventure</span>
        <span>Desktop &amp; Mobile Touch Ready</span>
      </div>
    `;

    const unlockAudio = () => {
      audioManager.startAmbience(0, 'main_menu');
      audioManager.unlockAudio();
    };

    el.querySelector('[data-action="continue"]')?.addEventListener('click', async () => {
      unlockAudio();
      audioManager.playUiClick();
      gameState.loadSavedGame();
      await TransitionManager.transitionScene(this.scene, 'GameplayScene', { isNew: false });
    });

    el.querySelector('[data-action="new"]')?.addEventListener('click', async () => {
      unlockAudio();
      audioManager.playUiClick();
      if (hasSave) {
        const confirmed = window.confirm('Start a new journey? Your current saved progress will be overwritten.');
        if (!confirmed) return;
      }
      gameState.startNewGame();
      await TransitionManager.transitionScene(this.scene, 'GameplayScene', { isNew: true });
    });

    el.querySelector('[data-action="chapters"]')?.addEventListener('click', async () => {
      unlockAudio();
      audioManager.playUiClick();
      await TransitionManager.transitionScene(this.scene, 'ChapterSelectScene');
    });

    el.querySelector('[data-action="settings"]')?.addEventListener('click', () => {
      unlockAudio();
      audioManager.playUiClick();
      SettingsModal.open();
    });

    el.querySelector('[data-action="credits"]')?.addEventListener('click', () => {
      unlockAudio();
      audioManager.playUiClick();
      CreditsModal.open();
    });

    overlay.appendChild(el);
    this.menuEl = el;
  }

  cleanupOverlay() {
    if (this.menuEl) {
      this.menuEl.remove();
      this.menuEl = null;
    }
  }
}
