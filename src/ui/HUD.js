import { GAME_CONFIG } from '../config/gameConfig.js';
import { CHAPTERS } from '../config/chaptersConfig.js';
import { gameState } from '../systems/GameStateManager.js';
import { MobileControls } from './MobileControls.js';

export class HUD {
  constructor(handlers) {
    this.handlers = handlers;
    this.root = null;
    this.mobileControls = null;
    this.toastTimer = null;
    this.nodes = {};
    this.lastValues = {};
    this.mount();
  }

  mount() {
    const overlay = document.getElementById('ui-overlay');
    if (!overlay) return;

    const root = document.createElement('div');
    root.className = 'hud-root';
    root.innerHTML = `
      <div class="hud-top">
        <div class="beacon-panel hud-lantern-card">
          <img class="hud-lantern-icon" data-role="lantern-img" src="./assets/ui/icons/icon_lantern.png" alt="Memory Lantern" />
          <div>
            <div style="display:flex;justify-content:space-between;gap:10px;align-items:center;">
              <span class="beacon-title" style="font-size:11px;" data-role="lantern-status">NO LANTERN</span>
              <span style="font-size:11px;color:var(--cyan-memory);" data-role="memories-count">0 / 12</span>
            </div>
            <div class="hud-charge-bar"><div class="hud-charge-fill" data-role="charge-fill"></div></div>
          </div>
        </div>

        <div class="portrait-warning">Rotate to landscape for best view</div>

        <div style="display:flex;align-items:flex-start;gap:8px;">
          <div class="beacon-panel hud-objective-card">
            <div class="hud-objective-label" data-role="chapter-area">CHAPTER I</div>
            <div class="hud-objective-text" data-role="objective">Explore the shore</div>
          </div>
          <button class="hud-icon-btn interactive" data-action="pause" title="Pause [Esc]">
            <img src="./assets/ui/icons/icon_pause.png" alt="Pause" />
            <span class="hud-icon-key">ESC</span>
          </button>
        </div>
      </div>

      <div style="display:flex;justify-content:center;pointer-events:none;">
        <div class="beacon-panel hud-prompt-pill" data-role="toast" style="display:none;color:var(--cyan-memory);"></div>
      </div>

      <div class="hud-bottom">
        <div class="hud-actions-bar">
          <button class="hud-icon-btn interactive" data-action="lantern" title="Toggle Memory Lantern [F]">
            <img src="./assets/ui/icons/icon_lantern.png" alt="Lantern" />
            <span class="hud-icon-key">F</span>
          </button>
          <button class="hud-icon-btn interactive" data-action="inventory" title="Satchel & Journal [I]">
            <img src="./assets/ui/icons/icon_journal.png" alt="Journal" />
            <span class="hud-icon-key">I</span>
          </button>
        </div>

        <div class="beacon-panel hud-prompt-pill interactive" data-role="prompt" style="display:none;cursor:pointer;"></div>

        <div style="font-size:11px;color:var(--text-muted);background:rgba(10,19,31,0.75);padding:4px 10px;border-radius:4px;border:1px solid var(--brass-dim);" data-role="area-tag">
          The Silent Shore
        </div>
      </div>
    `;

    this.nodes = {
      toast: root.querySelector('[data-role="toast"]'),
      prompt: root.querySelector('[data-role="prompt"]'),
      status: root.querySelector('[data-role="lantern-status"]'),
      fill: root.querySelector('[data-role="charge-fill"]'),
      mem: root.querySelector('[data-role="memories-count"]'),
      chapter: root.querySelector('[data-role="chapter-area"]'),
      objective: root.querySelector('[data-role="objective"]'),
      area: root.querySelector('[data-role="area-tag"]'),
      lanternBtn: root.querySelector('[data-action="lantern"]')
    };

    const bindTap = (selector, handler) => {
      root.querySelector(selector)?.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        handler?.();
      });
    };
    bindTap('[data-action="pause"]', () => this.handlers?.onPause?.());
    bindTap('[data-action="lantern"]', () => this.handlers?.onLantern?.());
    bindTap('[data-action="inventory"]', () => this.handlers?.onInventory?.());
    this.nodes.prompt?.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      this.handlers?.onInteract?.();
    });

    this.mobileControls = new MobileControls(root, this.handlers);
    overlay.appendChild(root);
    this.root = root;
    this.root.classList.toggle('touch-mode', Boolean(this.mobileControls.shouldShow()));
    this.refresh('The Silent Shore');
  }

  showToast(message, durationMs = 2800) {
    const el = this.nodes.toast;
    if (!el) return;
    el.textContent = message;
    el.style.display = 'flex';
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      if (el) el.style.display = 'none';
    }, durationMs);
  }

  setPrompt(label) {
    const el = this.nodes.prompt;
    if (!el) return;
    if (label) {
      const prefix = this.mobileControls?.shouldShow() ? 'TAP' : '[E]';
      el.textContent = `${prefix} ${label}`;
      el.style.display = 'flex';
    } else {
      el.style.display = 'none';
    }
  }

  setVisible(vis) {
    if (this.root) this.root.style.display = vis ? 'flex' : 'none';
  }

  refresh(areaName = '') {
    if (!this.root) return;
    const s = gameState.state;
    const chMeta = CHAPTERS[(s.currentChapter || 1) - 1];
    const values = {
      status: !s.hasLantern ? 'LANTERN UNDISCOVERED' : s.lanternActive ? 'LANTERN ACTIVE' : 'LANTERN READY',
      statusColor: s.lanternActive ? 'var(--cyan-memory)' : 'var(--brass-bright)',
      fill: `${s.hasLantern ? Math.round((s.lanternCharge / GAME_CONFIG.LANTERN_MAX_CHARGE) * 100) : 0}%`,
      mem: `${s.collectedMemories.length} / 12`,
      chapter: chMeta ? `${chMeta.subtitle.toUpperCase()} — ${chMeta.title.toUpperCase()}` : '',
      objective: s.objectiveText,
      area: areaName || this.lastValues.area || '',
      lanternEnabled: Boolean(s.hasLantern),
      lanternActive: Boolean(s.lanternActive)
    };
    const last = this.lastValues;

    if (values.status !== last.status && this.nodes.status) {
      this.nodes.status.textContent = values.status;
      last.status = values.status;
    }
    if (values.statusColor !== last.statusColor && this.nodes.status) {
      this.nodes.status.style.color = values.statusColor;
      last.statusColor = values.statusColor;
    }
    if (values.fill !== last.fill && this.nodes.fill) {
      this.nodes.fill.style.width = values.fill;
      last.fill = values.fill;
    }
    if (values.mem !== last.mem && this.nodes.mem) {
      this.nodes.mem.textContent = values.mem;
      last.mem = values.mem;
    }
    if (values.chapter !== last.chapter && this.nodes.chapter) {
      this.nodes.chapter.textContent = values.chapter;
      last.chapter = values.chapter;
    }
    if (values.objective !== last.objective && this.nodes.objective) {
      this.nodes.objective.textContent = values.objective;
      last.objective = values.objective;
    }
    if (values.area !== last.area && this.nodes.area) {
      this.nodes.area.textContent = values.area;
      last.area = values.area;
    }
    if (this.nodes.lanternBtn) {
      if (values.lanternEnabled !== last.lanternEnabled) {
        this.nodes.lanternBtn.style.opacity = values.lanternEnabled ? '1' : '0.4';
        last.lanternEnabled = values.lanternEnabled;
      }
      if (values.lanternActive !== last.lanternActive) {
        this.nodes.lanternBtn.classList.toggle('active', values.lanternActive);
        last.lanternActive = values.lanternActive;
      }
    }

    const touchVisible = Boolean(this.mobileControls?.refreshVisibility());
    if (touchVisible !== last.touchVisible) {
      this.root.classList.toggle('touch-mode', touchVisible);
      last.touchVisible = touchVisible;
    }
  }

  destroy() {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.mobileControls?.destroy();
    this.root?.remove();
    this.root = null;
    this.nodes = {};
    this.lastValues = {};
  }
}
