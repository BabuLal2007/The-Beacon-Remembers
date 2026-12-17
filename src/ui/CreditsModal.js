import { audioManager } from '../systems/AudioManager.js';

export class CreditsModal {
  static open(onClose) {
    const overlay = document.getElementById('ui-overlay');
    if (!overlay) return null;

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="beacon-panel modal-card narrow interactive" role="dialog" aria-label="Credits" style="text-align:center;">
        <h2 class="beacon-title" style="margin:0 0 12px;font-size:24px;">The Beacon Remembers</h2>
        <p style="font-family:var(--font-body);font-size:19px;color:var(--text-main);line-height:1.5;margin:0 0 14px;">
          A 2D Atmospheric Mystery, Exploration &amp; Puzzle Adventure.
        </p>
        <div style="font-size:13px;color:var(--text-muted);line-height:1.7;margin-bottom:18px;">
          <div><strong style="color:var(--brass);">Engine:</strong> Phaser 3 &amp; Vite</div>
          <div><strong style="color:var(--brass);">Artwork:</strong> Five-Batch Supplied Illustration &amp; Sprite Collection</div>
          <div><strong style="color:var(--brass);">Audio:</strong> Procedural Web Audio Atmospheric Engine</div>
          <div><strong style="color:var(--brass);">Characters:</strong> Apprentice, The Keeper, Memory Moth, Drowned Echo</div>
        </div>
        <button class="beacon-btn primary" data-action="close">Return</button>
      </div>
    `;

    modal.querySelector('[data-action="close"]')?.addEventListener('click', () => {
      audioManager.playUiClick();
      modal.remove();
      onClose?.();
    });

    overlay.appendChild(modal);
    return modal;
  }
}
