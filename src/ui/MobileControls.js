import { inputManager } from '../systems/InputManager.js';
import { gameState } from '../systems/GameStateManager.js';

export class MobileControls {
  constructor(parentEl, handlers) {
    this.parentEl = parentEl;
    this.handlers = handlers;
    this.el = null;
    this.lastVisible = null;
    this.boundBlur = () => this.releaseAll();
    this.mount();
  }

  shouldShow() {
    const pref = gameState.settings.mobileControls || 'auto';
    if (pref === 'always') return true;
    if (pref === 'off') return false;
    const coarse = typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window || navigator.maxTouchPoints > 0);
    return Boolean(coarse);
  }

  mount() {
    const el = document.createElement('div');
    el.className = 'mobile-controls';
    el.style.display = this.shouldShow() ? 'flex' : 'none';
    el.innerHTML = `
      <div class="touch-cluster">
        <button class="touch-btn" data-hold="left" aria-label="Move Left">&#9664;</button>
        <button class="touch-btn" data-hold="right" aria-label="Move Right">&#9654;</button>
      </div>
      <div class="touch-cluster">
        <button class="touch-btn" data-tap="lantern" aria-label="Memory Lantern">
          <img src="./assets/ui/icons/icon_lantern.png" alt="" />
        </button>
        <button class="touch-btn" data-tap="interact" aria-label="Interact">
          <img src="./assets/ui/icons/icon_interact.png" alt="" />
        </button>
        <button class="touch-btn" data-tap="jump" aria-label="Jump">
          <img src="./assets/ui/icons/icon_jump.png" alt="" />
        </button>
      </div>
    `;

    el.querySelectorAll('[data-hold]').forEach((btn) => {
      const action = btn.dataset.hold;
      const press = (ev) => {
        ev.preventDefault();
        try { btn.setPointerCapture?.(ev.pointerId); } catch {}
        btn.classList.add('pressed');
        inputManager.setVirtual(action, true);
      };
      const release = (ev) => {
        ev?.preventDefault?.();
        btn.classList.remove('pressed');
        inputManager.setVirtual(action, false);
      };
      btn.addEventListener('pointerdown', press);
      ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture'].forEach((type) => {
        btn.addEventListener(type, release);
      });
    });

    el.querySelectorAll('[data-tap]').forEach((btn) => {
      const action = btn.dataset.tap;
      btn.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        try { btn.setPointerCapture?.(ev.pointerId); } catch {}
        btn.classList.add('pressed');
        if (action === 'lantern') this.handlers?.onLantern?.();
        else if (action === 'interact') this.handlers?.onInteract?.();
        else inputManager.setVirtual(action, true);
      });
      const release = () => {
        btn.classList.remove('pressed');
        if (action === 'jump') inputManager.setVirtual('jump', false);
      };
      ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture'].forEach((type) => {
        btn.addEventListener(type, release);
      });
    });

    window.addEventListener('blur', this.boundBlur);
    this.parentEl.appendChild(el);
    this.el = el;
  }

  refreshVisibility() {
    const visible = this.shouldShow();
    if (this.lastVisible !== visible && this.el) {
      this.el.style.display = visible ? 'flex' : 'none';
    }
    this.lastVisible = visible;
    return visible;
  }

  releaseAll() {
    inputManager.clearAll();
    this.el?.querySelectorAll('.pressed').forEach((b) => b.classList.remove('pressed'));
  }

  destroy() {
    window.removeEventListener('blur', this.boundBlur);
    this.el?.remove();
    this.el = null;
  }
}
