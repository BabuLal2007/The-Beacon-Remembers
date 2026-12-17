export class InputManager {
  constructor() {
    this.keys = new Set();
    this.justPressed = new Set();
    this.virtual = {
      left: false,
      right: false,
      run: false,
      jump: false,
      interact: false,
      lantern: false
    };
    this.virtualJustPressed = new Set();
    this.blocked = false;
    this._boundKeyDown = (e) => this.onKeyDown(e);
    this._boundKeyUp = (e) => this.onKeyUp(e);
    this._boundBlur = () => this.clearAll();
  }

  attach() {
    if (typeof window === 'undefined') return;
    window.addEventListener('keydown', this._boundKeyDown);
    window.addEventListener('keyup', this._boundKeyUp);
    window.addEventListener('blur', this._boundBlur);
  }

  detach() {
    if (typeof window === 'undefined') return;
    window.removeEventListener('keydown', this._boundKeyDown);
    window.removeEventListener('keyup', this._boundKeyUp);
    window.removeEventListener('blur', this._boundBlur);
  }

  onKeyDown(e) {
    if (e.repeat) return;
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    if (!this.keys.has(code)) {
      this.justPressed.add(code);
    }
    this.keys.add(code);
  }

  onKeyUp(e) {
    this.keys.delete(e.code);
  }

  setVirtual(action, active) {
    if (active && !this.virtual[action]) {
      this.virtualJustPressed.add(action);
    }
    this.virtual[action] = active;
  }

  clearAll() {
    this.keys.clear();
    this.justPressed.clear();
    this.virtualJustPressed.clear();
    for (const k of Object.keys(this.virtual)) {
      this.virtual[k] = false;
    }
  }

  setBlocked(flag) {
    this.blocked = Boolean(flag);
    // Always clear on both block and unblock so a key pressed to close a modal
    // (or held during a transition) cannot leak into the next gameplay frame.
    this.clearAll();
  }

  isLeft() {
    if (this.blocked) return false;
    return this.keys.has('ArrowLeft') || this.keys.has('KeyA') || this.virtual.left;
  }

  isRight() {
    if (this.blocked) return false;
    return this.keys.has('ArrowRight') || this.keys.has('KeyD') || this.virtual.right;
  }

  isRun() {
    if (this.blocked) return false;
    return this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.virtual.run;
  }

  consumeJump() {
    if (this.blocked) return false;
    const hit = this.justPressed.has('Space') || this.justPressed.has('KeyW') || this.justPressed.has('ArrowUp') || this.virtualJustPressed.has('jump');
    this.justPressed.delete('Space');
    this.justPressed.delete('KeyW');
    this.justPressed.delete('ArrowUp');
    this.virtualJustPressed.delete('jump');
    return hit;
  }

  consumeInteract() {
    if (this.blocked) return false;
    const hit = this.justPressed.has('KeyE') || this.justPressed.has('Enter') || this.virtualJustPressed.has('interact');
    this.justPressed.delete('KeyE');
    this.justPressed.delete('Enter');
    this.virtualJustPressed.delete('interact');
    return hit;
  }

  consumeLantern() {
    if (this.blocked) return false;
    const hit = this.justPressed.has('KeyF') || this.justPressed.has('KeyQ') || this.justPressed.has('Digit1') || this.virtualJustPressed.has('lantern');
    this.justPressed.delete('KeyF');
    this.justPressed.delete('KeyQ');
    this.justPressed.delete('Digit1');
    this.virtualJustPressed.delete('lantern');
    return hit;
  }

  consumePause() {
    if (this.blocked) return false;
    const hit = this.justPressed.has('Escape') || this.justPressed.has('KeyP');
    this.justPressed.delete('Escape');
    this.justPressed.delete('KeyP');
    return hit;
  }

  endFrame() {
    this.justPressed.clear();
    this.virtualJustPressed.clear();
  }
}

export const inputManager = new InputManager();
