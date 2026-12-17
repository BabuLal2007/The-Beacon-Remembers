import Phaser from 'phaser';
import { CHAPTERS } from '../config/chaptersConfig.js';
import { gameState } from '../systems/GameStateManager.js';
import { SaveManager } from '../systems/SaveManager.js';
import { audioManager } from '../systems/AudioManager.js';
import { TransitionManager } from '../systems/TransitionManager.js';

export class ChapterSelectScene extends Phaser.Scene {
  constructor() {
    super('ChapterSelectScene');
    this.rootEl = null;
  }

  create() {
    audioManager.startAmbience(0, 'chapter_select');
    const { width, height } = this.scale;
    this.add.image(width / 2, height / 2, 'ch1_shore_sky').setDisplaySize(width, height).setAlpha(0.7);
    this.renderOverlay();
    this.events.once('shutdown', () => this.cleanup());
    this.events.once('destroy', () => this.cleanup());
  }

  renderOverlay() {
    this.cleanup();
    const overlay = document.getElementById('ui-overlay');
    if (!overlay) return;

    const saved = SaveManager.loadGame();
    const unlocked = new Set(saved?.unlockedChapters || gameState.state.unlockedChapters || [1]);
    const completed = new Set(saved?.completedChapters || gameState.state.completedChapters || []);

    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.innerHTML = `
      <div class="beacon-panel modal-card interactive" role="dialog" aria-modal="true" aria-label="Chapter selection">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--brass-dim);padding-bottom:10px;">
          <div>
            <div style="font-size:11px;color:var(--brass);letter-spacing:0.14em;">THE BEACON REMEMBERS</div>
            <h2 class="beacon-title" style="margin:2px 0 0;font-size:24px;">Chapter Selection</h2>
          </div>
          <button class="beacon-btn" data-action="back" style="padding:7px 14px;">Back to Menu</button>
        </div>
        <div class="chapter-grid">
          ${CHAPTERS.map((ch) => {
            const isUnlocked = unlocked.has(ch.id);
            const isDone = completed.has(ch.id);
            const badge = isDone ? 'COMPLETED' : isUnlocked ? 'UNLOCKED' : 'LOCKED';
            return `
              <div class="beacon-panel chapter-card${isUnlocked ? '' : ' locked'}">
                <div style="font-size:12px;color:${isDone ? 'var(--cyan-memory)' : 'var(--brass)'};letter-spacing:0.1em;">
                  ${ch.subtitle} &bull; ${badge}
                </div>
                <img src="./${ch.thumb}" alt="${ch.title}" />
                <div class="beacon-title" style="font-size:15px;">${ch.title}</div>
                <div style="font-family:var(--font-body);font-size:15px;color:var(--text-muted);flex:1;">${ch.description}</div>
                <button class="beacon-btn ${isUnlocked ? 'primary' : ''}" data-chapter="${ch.id}" ${isUnlocked ? '' : 'disabled'} style="padding:8px 12px;font-size:13px;">
                  ${isUnlocked ? 'Play Chapter' : 'Locked'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    wrap.querySelector('[data-action="back"]')?.addEventListener('click', async () => {
      audioManager.playUiClick();
      await TransitionManager.transitionScene(this.scene, 'MainMenuScene');
    });

    wrap.querySelectorAll('button[data-chapter]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const chId = parseInt(btn.dataset.chapter, 10);
        audioManager.playUiClick();
        gameState.startChapter(chId);
        await TransitionManager.transitionScene(this.scene, 'GameplayScene', { isNew: chId === 1 });
      });
    });

    overlay.appendChild(wrap);
    this.rootEl = wrap;
  }

  cleanup() {
    if (this.rootEl) {
      this.rootEl.remove();
      this.rootEl = null;
    }
  }
}
