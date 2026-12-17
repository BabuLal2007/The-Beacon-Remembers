import { audioManager } from './AudioManager.js';
import { inputManager } from './InputManager.js';
import { gameState } from './GameStateManager.js';

export class CinematicSystem {
  static play(slides, onDone) {
    const overlay = document.getElementById('ui-overlay');
    if (!overlay || !slides?.length) {
      onDone?.();
      return;
    }

    inputManager.setBlocked(true);
    audioManager.beginCinematic();
    let idx = 0;

    const el = document.createElement('div');
    el.className = `cinematic-overlay${window.innerHeight <= 520 ? ' short-viewport' : ''}`;

    const finish = () => {
      window.removeEventListener('keydown', onKey);
      el.remove();
      audioManager.endCinematic();
      inputManager.setBlocked(false);
      onDone?.();
    };

    const render = () => {
      const s = slides[idx];
      if (!s) {
        finish();
        return;
      }
      el.innerHTML = `
        <img class="cinematic-image" src="./${s.image}" alt="Story sequence" />
        ${gameState.settings.subtitles !== false ? `<div class="cinematic-caption" role="status">${s.caption}</div>` : ''}
        <div style="display:flex;gap:12px;margin-top:18px;">
          <button class="beacon-btn primary interactive" data-action="next">${idx < slides.length - 1 ? 'Continue' : 'Begin'}</button>
          <button class="beacon-btn interactive" data-action="skip">Skip</button>
        </div>
      `;
      el.querySelector('[data-action="next"]')?.addEventListener('click', () => {
        audioManager.playUiConfirm();
        idx += 1;
        if (idx >= slides.length) finish();
        else render();
      });
      el.querySelector('[data-action="skip"]')?.addEventListener('click', () => {
        audioManager.playUiConfirm();
        finish();
      });
    };

    const onKey = (e) => {
      if (['KeyE', 'Enter', 'Space'].includes(e.code)) {
        e.preventDefault();
        audioManager.playUiConfirm();
        idx += 1;
        if (idx >= slides.length) finish();
        else render();
      } else if (e.code === 'Escape') {
        finish();
      }
    };

    window.addEventListener('keydown', onKey);
    render();
    overlay.appendChild(el);
  }
}
