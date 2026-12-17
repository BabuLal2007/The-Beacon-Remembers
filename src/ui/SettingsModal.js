import { gameState } from '../systems/GameStateManager.js';
import { audioManager } from '../systems/AudioManager.js';

export class SettingsModal {
  static open(onClose) {
    const overlay = document.getElementById('ui-overlay');
    if (!overlay) return null;

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop settings-modal-backdrop';
    const s = { ...gameState.settings };

    modal.innerHTML = `
      <div class="beacon-panel modal-card interactive" role="dialog" aria-modal="true" aria-label="Settings">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--brass-dim);padding-bottom:10px;">
          <h2 class="beacon-title" style="margin:0;font-size:22px;">Settings</h2>
          <button class="beacon-btn" data-action="close" style="padding:6px 14px;">Close</button>
        </div>
        <div class="settings-grid">
          <div>
            <h3 class="beacon-title" style="font-size:14px;margin:0 0 10px;">Audio</h3>
            <div class="setting-row"><span>Master Volume</span><input type="range" min="0" max="1" step="0.05" data-key="masterVolume" value="${s.masterVolume}" /></div>
            <div class="setting-row"><span>Music Volume</span><input type="range" min="0" max="1" step="0.05" data-key="musicVolume" value="${s.musicVolume}" /></div>
            <div class="setting-row"><span>Environment Volume</span><input type="range" min="0" max="1" step="0.05" data-key="ambientVolume" value="${s.ambientVolume}" /></div>
            <div class="setting-row"><span>SFX Volume</span><input type="range" min="0" max="1" step="0.05" data-key="sfxVolume" value="${s.sfxVolume}" /></div>
            <div class="setting-row"><span>Dialogue Volume</span><input type="range" min="0" max="1" step="0.05" data-key="dialogueVolume" value="${s.dialogueVolume ?? 0.85}" /></div>
          </div>
          <div>
            <h3 class="beacon-title" style="font-size:14px;margin:0 0 10px;">Display &amp; Controls</h3>
            <div class="setting-row">
              <span>Fullscreen</span>
              <button class="beacon-btn" data-action="fullscreen" style="padding:5px 12px;font-size:12px;">Toggle Fullscreen</button>
            </div>
            <div class="setting-row">
              <span>Dialogue Speed</span>
              <select data-key="textSpeed" style="background:#0d1926;color:#ede6d6;border:1px solid var(--brass-dim);padding:4px 8px;border-radius:4px;">
                <option value="slow" ${s.textSpeed === 'slow' ? 'selected' : ''}>Slow</option>
                <option value="normal" ${s.textSpeed === 'normal' ? 'selected' : ''}>Normal</option>
                <option value="fast" ${s.textSpeed === 'fast' ? 'selected' : ''}>Fast</option>
              </select>
            </div>
            <div class="setting-row">
              <span>Mobile Touch Controls</span>
              <select data-key="mobileControls" style="background:#0d1926;color:#ede6d6;border:1px solid var(--brass-dim);padding:4px 8px;border-radius:4px;">
                <option value="auto" ${s.mobileControls === 'auto' ? 'selected' : ''}>Auto Detect</option>
                <option value="always" ${s.mobileControls === 'always' ? 'selected' : ''}>Always On</option>
                <option value="off" ${s.mobileControls === 'off' ? 'selected' : ''}>Off</option>
              </select>
            </div>
            <div class="setting-row">
              <span>Screen Shake</span>
              <input type="checkbox" data-key="screenShake" ${s.screenShake ? 'checked' : ''} />
            </div>
            <div class="setting-row">
              <span>Visual Effects</span>
              <select data-key="visualEffects" style="background:#0d1926;color:#ede6d6;border:1px solid var(--brass-dim);padding:4px 8px;border-radius:4px;">
                <option value="high" ${s.visualEffects === 'high' ? 'selected' : ''}>Full</option>
                <option value="low" ${s.visualEffects === 'low' ? 'selected' : ''}>Reduced</option>
              </select>
            </div>
            <div class="setting-row">
              <span>Cinematic Captions</span>
              <input type="checkbox" data-key="subtitles" ${s.subtitles !== false ? 'checked' : ''} />
            </div>
          </div>
        </div>
        <div style="border-top:1px solid var(--brass-dim);padding-top:12px;font-size:13px;color:var(--text-muted);line-height:1.5;">
          <strong style="color:var(--brass);">Controls:</strong>
          Move: <code>A/D</code> or <code>←/→</code> &nbsp;|&nbsp;
          Sprint: <code>Shift</code> &nbsp;|&nbsp;
          Jump: <code>W</code> / <code>Space</code> &nbsp;|&nbsp;
          Interact: <code>E</code> &nbsp;|&nbsp;
          Memory Lantern: <code>F</code> / <code>Q</code> &nbsp;|&nbsp;
          Inventory: <code>I</code> &nbsp;|&nbsp;
          Pause: <code>Esc</code>
        </div>
      </div>
    `;

    modal.querySelectorAll('input[type="range"]').forEach((el) => {
      el.addEventListener('input', () => {
        const key = el.dataset.key;
        gameState.updateSettings({ [key]: parseFloat(el.value) });
        audioManager.applySettings(gameState.settings);
      });
    });

    modal.querySelectorAll('select').forEach((el) => {
      el.addEventListener('change', () => {
        gameState.updateSettings({ [el.dataset.key]: el.value });
      });
    });

    modal.querySelectorAll('input[type="checkbox"]').forEach((el) => {
      el.addEventListener('change', () => {
        gameState.updateSettings({ [el.dataset.key]: el.checked });
      });
    });

    modal.querySelector('[data-action="fullscreen"]')?.addEventListener('click', () => {
      audioManager.playUiClick();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });

    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      window.removeEventListener('keydown', onKey);
      audioManager.playUiBack();
      modal.remove();
      onClose?.();
    };
    const onKey = (e) => {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        e.stopImmediatePropagation();
        close();
      }
    };
    modal.querySelector('[data-action="close"]')?.addEventListener('click', close);
    window.addEventListener('keydown', onKey);
    overlay.appendChild(modal);
    modal.querySelector('[data-action="close"]')?.focus?.();
    return modal;
  }
}
