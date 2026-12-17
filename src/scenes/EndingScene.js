import Phaser from 'phaser';
import { gameState } from '../systems/GameStateManager.js';
import { audioManager } from '../systems/AudioManager.js';
import { TransitionManager } from '../systems/TransitionManager.js';
import { shouldReduceEffects } from '../config/accessibilityConfig.js';

export class EndingScene extends Phaser.Scene {
  constructor() {
    super('EndingScene');
    this.el = null;
  }

  create() {
    const { width, height } = this.scale;
    const bg = this.add.image(width / 2, height / 2, 'cin_ending').setDisplaySize(width, height);
    if (!shouldReduceEffects(gameState.settings)) {
      this.tweens.add({
        targets: bg,
        scaleX: bg.scaleX * 1.04,
        scaleY: bg.scaleY * 1.04,
        duration: 12000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }

    audioManager.startAmbience(5, 'ending');

    const overlay = document.getElementById('ui-overlay');
    if (overlay) {
      const memoriesCount = gameState.state.collectedMemories.length;
      const div = document.createElement('div');
      div.className = 'modal-backdrop ending-backdrop';
      div.innerHTML = `
        <div class="beacon-panel modal-card interactive" style="max-width:780px;text-align:center;">
          <div style="font-size:12px;color:var(--cyan-memory);letter-spacing:0.15em;">THE LAST BEACON REKINDLED</div>
          <h2 class="beacon-title" style="margin:6px 0 12px;font-size:28px;">Dawn Over the Forgotten Isle</h2>
          <p style="font-family:var(--font-body);font-size:20px;line-height:1.5;color:var(--text-main);margin:0 0 14px;">
            As the Fresnel lens turns once more, warm golden light sweeps across the village and harbor.
            The Keeper's final promise is fulfilled, the Drowned Echoes find peace in remembered names,
            and the island remembers itself.
          </p>
          <div style="font-size:13px;color:var(--brass);margin-bottom:18px;">
            Memories Restored: ${memoriesCount} / 12 &bull; All Four Chapters Completed
          </div>
          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
            <button class="beacon-btn primary" data-action="menu">Return to Main Menu</button>
            <button class="beacon-btn" data-action="chapters">Replay Chapters</button>
          </div>
        </div>
      `;

      div.querySelector('[data-action="menu"]')?.addEventListener('click', async () => {
        audioManager.playUiClick();
        audioManager.stopAllLoops();
        await TransitionManager.transitionScene(this.scene, 'MainMenuScene');
      });

      div.querySelector('[data-action="chapters"]')?.addEventListener('click', async () => {
        audioManager.playUiClick();
        await TransitionManager.transitionScene(this.scene, 'ChapterSelectScene');
      });

      overlay.appendChild(div);
      this.el = div;
    }

    this.events.once('shutdown', () => {
      if (this.el) {
        this.el.remove();
        this.el = null;
      }
      audioManager.stopAllLoops();
    });
  }
}
