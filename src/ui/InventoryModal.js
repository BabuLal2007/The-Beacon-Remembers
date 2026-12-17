import { ITEMS, MEMORIES } from '../data/memories.js';
import { gameState } from '../systems/GameStateManager.js';
import { audioManager } from '../systems/AudioManager.js';
import { inputManager } from '../systems/InputManager.js';

export class InventoryModal {
  static open(onClose) {
    const overlay = document.getElementById('ui-overlay');
    if (!overlay) return;

    inputManager.setBlocked(true);
    let tab = 'items';
    const invIds = gameState.state.inventory;
    const memIds = gameState.state.collectedMemories;
    let selectedId = invIds[0] || null;

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';

    const render = () => {
      const list = tab === 'items'
        ? invIds.map((id) => ITEMS[id]).filter(Boolean)
        : memIds.map((id) => MEMORIES[id]).filter(Boolean);

      if (!selectedId || !list.some((x) => x.id === selectedId)) {
        selectedId = list[0]?.id || null;
      }
      const selected = list.find((x) => x.id === selectedId) || null;

      modal.innerHTML = `
        <div class="beacon-panel modal-card interactive" role="dialog" aria-label="Inventory and Memory Journal">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--brass-dim);padding-bottom:10px;gap:10px;flex-wrap:wrap;">
            <div>
              <div style="font-size:11px;color:var(--brass);letter-spacing:0.12em;">THE BEACON REMEMBERS</div>
              <h2 class="beacon-title" style="margin:2px 0 0;font-size:22px;">Satchel &amp; Memory Journal</h2>
            </div>
            <div style="display:flex;gap:8px;">
              <button class="beacon-btn ${tab === 'items' ? 'primary' : ''}" data-tab="items" style="padding:7px 14px;font-size:12px;">Items (${invIds.length})</button>
              <button class="beacon-btn ${tab === 'memories' ? 'primary' : ''}" data-tab="memories" style="padding:7px 14px;font-size:12px;">Memories (${memIds.length}/12)</button>
              <button class="beacon-btn" data-action="close" style="padding:7px 14px;font-size:12px;">Close [Esc]</button>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:16px;margin-top:16px;">
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:10px;align-content:start;">
              ${list.length === 0 ? `<div style="grid-column:1/-1;color:var(--text-muted);padding:18px 0;">No ${tab === 'items' ? 'items carried' : 'memories captured'} yet.</div>` : list.map((entry) => `
                <button class="beacon-panel interactive" data-select="${entry.id}" style="padding:10px;cursor:pointer;text-align:center;border-color:${entry.id === selectedId ? 'var(--cyan-memory)' : 'var(--brass-dim)'};">
                  <img src="./${entry.icon}" alt="${entry.name || entry.title}" style="width:52px;height:52px;object-fit:contain;display:block;margin:0 auto 6px;" />
                  <div style="font-family:var(--font-display);font-size:11px;color:var(--text-main);line-height:1.2;">${entry.name || entry.title}</div>
                </button>
              `).join('')}
            </div>

            <div class="beacon-panel" style="padding:16px;min-height:220px;display:flex;flex-direction:column;align-items:center;text-align:center;">
              ${selected ? `
                <img src="./${selected.icon}" alt="${selected.name || selected.title}" style="width:84px;height:84px;object-fit:contain;margin-bottom:10px;" />
                <div class="beacon-title" style="font-size:17px;margin-bottom:6px;">${selected.name || selected.title}</div>
                <p style="font-family:var(--font-body);font-size:18px;line-height:1.45;color:var(--text-main);margin:0;">
                  ${selected.description || selected.summary}
                </p>
              ` : `<div style="color:var(--text-muted);margin:auto;">Explore the island and raise the Memory Lantern [F] to gather fragments.</div>`}
            </div>
          </div>
        </div>
      `;

      modal.querySelectorAll('[data-tab]').forEach((b) => {
        b.addEventListener('click', () => {
          audioManager.playUiClick();
          tab = b.dataset.tab;
          selectedId = null;
          render();
        });
      });

      modal.querySelectorAll('[data-select]').forEach((b) => {
        b.addEventListener('click', () => {
          audioManager.playUiClick();
          selectedId = b.dataset.select;
          render();
        });
      });

      modal.querySelector('[data-action="close"]')?.addEventListener('click', close);
    };

    const close = () => {
      audioManager.playUiClick();
      window.removeEventListener('keydown', onKey);
      modal.remove();
      inputManager.setBlocked(false);
      onClose?.();
    };

    const onKey = (e) => {
      if (e.code === 'Escape' || e.code === 'KeyI' || e.code === 'KeyJ') {
        e.preventDefault();
        close();
      }
    };

    window.addEventListener('keydown', onKey);
    render();
    overlay.appendChild(modal);
  }
}
