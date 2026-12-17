import Phaser from 'phaser';
import { audioManager } from '../systems/AudioManager.js';
import { inputManager } from '../systems/InputManager.js';
import { TransitionManager } from '../systems/TransitionManager.js';
import { SettingsModal } from '../ui/SettingsModal.js';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super('PauseScene');
    this.modalEl = null;
    this.escHandler = null;
  }

  create() {
    audioManager.setPaused(true);
    inputManager.setBlocked(true);
    this.renderOverlay();

    this.escHandler = (e) => {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (document.querySelector('.settings-modal-backdrop')) return;
        this.resumeGame();
      }
    };
    window.addEventListener('keydown', this.escHandler);

    this.events.once('shutdown', () => this.cleanup());
    this.events.once('destroy', () => this.cleanup());
  }

  renderOverlay() {
    this.cleanupOverlayOnly();
    const overlay = document.getElementById('ui-overlay');
    if (!overlay) return;

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="beacon-panel modal-card narrow interactive" role="dialog" aria-modal="true" aria-label="Game paused" style="text-align:center;">
        <div style="font-size:11px;color:var(--brass);letter-spacing:0.14em;">THE BEACON REMEMBERS</div>
        <h2 class="beacon-title" style="margin:4px 0 18px;font-size:28px;">Game Paused</h2>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <button class="beacon-btn primary" data-action="resume">Resume</button>
          <button class="beacon-btn" data-action="restart">Restart Checkpoint</button>
          <button class="beacon-btn" data-action="settings">Settings</button>
          <button class="beacon-btn" data-action="menu">Main Menu</button>
        </div>
      </div>
    `;

    modal.querySelector('[data-action="resume"]')?.addEventListener('click', () => this.resumeGame());

    modal.querySelector('[data-action="restart"]')?.addEventListener('click', async () => {
      audioManager.playUiClick();
      this.cleanup();
      this.scene.stop('PauseScene');
      this.scene.stop('GameplayScene');
      await TransitionManager.transitionScene(this.scene, 'GameplayScene', { isRestart: true });
    });

    modal.querySelector('[data-action="settings"]')?.addEventListener('click', () => {
      audioManager.playUiClick();
      modal.style.display = 'none';
      SettingsModal.open(() => {
        modal.style.display = 'flex';
      });
    });

    modal.querySelector('[data-action="menu"]')?.addEventListener('click', async () => {
      audioManager.playUiClick();
      audioManager.stopAllLoops();
      this.cleanup();
      this.scene.stop('PauseScene');
      this.scene.stop('GameplayScene');
      await TransitionManager.transitionScene(this.scene, 'MainMenuScene');
    });

    overlay.appendChild(modal);
    this.modalEl = modal;
  }

  resumeGame() {
    document.querySelectorAll('.settings-modal-backdrop').forEach((el) => el.remove());
    if (this.modalEl) this.modalEl.style.display = 'flex';
    audioManager.playUiConfirm();
    this.cleanup();
    this.scene.stop('PauseScene');
    this.scene.resume('GameplayScene');
  }

  cleanupOverlayOnly() {
    if (this.modalEl) {
      this.modalEl.remove();
      this.modalEl = null;
    }
  }

  cleanup() {
    this.cleanupOverlayOnly();
    audioManager.setPaused(false);
    inputManager.setBlocked(false);
    if (this.escHandler) {
      window.removeEventListener('keydown', this.escHandler);
      this.escHandler = null;
    }
  }
}
