import { DIALOGUES } from '../data/dialogues.js';
import { gameState } from './GameStateManager.js';
import { audioManager } from './AudioManager.js';
import { inputManager } from './InputManager.js';
import { prefersReducedMotion } from '../config/accessibilityConfig.js';

export class DialogueSystem {
  constructor() {
    this.active = false;
    this.el = null;
    this.lines = [];
    this.index = 0;
    this.charIdx = 0;
    this.typingTimer = null;
    this.onComplete = null;
    this.keyHandler = null;
  }

  start(dialogueId, onComplete) {
    const script = DIALOGUES[dialogueId];
    if (!script || script.length === 0) {
      onComplete?.();
      return;
    }
    this.stop();
    this.active = true;
    this.lines = script;
    this.index = 0;
    this.onComplete = onComplete;
    inputManager.setBlocked(true);
    audioManager.pushDuck('dialogue', 'dialogue');

    const overlay = document.getElementById('ui-overlay');
    if (!overlay) {
      this.finish();
      return;
    }

    const wrap = document.createElement('div');
    wrap.className = 'dialogue-backdrop';
    overlay.appendChild(wrap);
    this.el = wrap;

    this.keyHandler = (e) => {
      if (!this.active) return;
      if (['KeyE', 'Enter', 'Space'].includes(e.code)) {
        e.preventDefault();
        this.advance();
      } else if (e.code === 'Escape') {
        this.finish();
      }
    };
    window.addEventListener('keydown', this.keyHandler);
    this.renderLine();
  }

  getPortraitSrc(portraitKey) {
    const map = {
      p_apprentice_neutral: 'assets/portraits/apprentice_neutral.png',
      p_apprentice_surprised: 'assets/portraits/apprentice_surprised.png',
      p_apprentice_determined: 'assets/portraits/apprentice_determined.png',
      p_apprentice_worried: 'assets/portraits/apprentice_worried.png',
      p_keeper_neutral: 'assets/portraits/keeper_neutral.png',
      p_keeper_sorrow: 'assets/portraits/keeper_sorrow.png',
      p_keeper_concerned: 'assets/portraits/keeper_concerned.png',
      p_keeper_warm: 'assets/portraits/keeper_warm.png',
      p_keeper_shocked: 'assets/portraits/keeper_shocked.png',
      p_keeper_stern: 'assets/portraits/keeper_stern.png',
      p_moth_curious: 'assets/portraits/moth_curious.png',
      p_moth_happy: 'assets/portraits/moth_happy.png',
      p_moth_startled: 'assets/portraits/moth_startled.png',
      p_moth_glowing: 'assets/portraits/moth_glowing.png',
      p_echo: 'assets/portraits/echo_portrait.png'
    };
    return `./${map[portraitKey] || map.p_apprentice_neutral}`;
  }

  renderLine() {
    if (!this.el) return;
    if (this.typingTimer) {
      clearInterval(this.typingTimer);
      this.typingTimer = null;
    }

    const line = this.lines[this.index];
    if (!line) {
      this.finish();
      return;
    }

    this.charIdx = 0;
    const speedMap = { slow: 34, normal: 20, fast: 9 };
    const msPerChar = speedMap[gameState.settings.textSpeed] || 20;
    const instantText = prefersReducedMotion();

    this.el.innerHTML = `
      <div class="beacon-panel dialogue-box interactive" role="dialog" aria-modal="true" aria-label="Dialogue">
        <div class="dialogue-portrait-frame">
          <img src="${this.getPortraitSrc(line.portrait)}" alt="${line.speaker}" />
        </div>
        <div class="dialogue-content">
          <div class="dialogue-speaker">${line.speaker}</div>
          <div class="dialogue-text" data-role="text"></div>
          ${line.choices ? `<div class="dialogue-choices" data-role="choices" style="display:none;">
            ${line.choices.map((c) => `<button class="beacon-btn" data-next="${c.next}" style="font-size:13px;padding:7px 14px;">${c.label}</button>`).join('')}
          </div>` : ''}
          <div class="dialogue-next-hint" data-role="hint">${line.choices ? 'Select a response' : 'Click or press [E] to continue &raquo;'}</div>
        </div>
      </div>
    `;

    const textNode = this.el.querySelector('[data-role="text"]');
    const choicesNode = this.el.querySelector('[data-role="choices"]');
    const boxNode = this.el.querySelector('.dialogue-box');

    if (line.choices && choicesNode) {
      choicesNode.querySelectorAll('button[data-next]').forEach((btn) => {
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          audioManager.playUiClick();
          const targetIdx = parseInt(btn.dataset.next, 10);
          if (targetIdx >= this.lines.length) {
            this.finish();
          } else {
            this.index = targetIdx;
            this.renderLine();
          }
        });
      });
    }

    boxNode?.addEventListener('click', () => {
      if (!line.choices || this.charIdx < line.text.length) {
        this.advance();
      }
    });

    if (instantText) {
      this.charIdx = line.text.length;
      if (textNode) textNode.textContent = line.text;
      if (choicesNode) choicesNode.style.display = 'flex';
      return;
    }

    this.typingTimer = setInterval(() => {
      this.charIdx += 1;
      if (textNode) {
        textNode.textContent = line.text.slice(0, this.charIdx);
      }
      if (this.charIdx % 4 === 1) {
        audioManager.playDialogueBlip(line.speaker);
      }
      if (this.charIdx >= line.text.length) {
        clearInterval(this.typingTimer);
        this.typingTimer = null;
        if (choicesNode) choicesNode.style.display = 'flex';
      }
    }, msPerChar);
  }

  advance() {
    const line = this.lines[this.index];
    if (!line) {
      this.finish();
      return;
    }

    if (this.charIdx < line.text.length) {
      if (this.typingTimer) {
        clearInterval(this.typingTimer);
        this.typingTimer = null;
      }
      this.charIdx = line.text.length;
      const textNode = this.el?.querySelector('[data-role="text"]');
      if (textNode) textNode.textContent = line.text;
      const choicesNode = this.el?.querySelector('[data-role="choices"]');
      if (choicesNode) choicesNode.style.display = 'flex';
      return;
    }

    if (line.choices) return;

    audioManager.playUiConfirm();
    this.index += 1;
    if (this.index >= this.lines.length) {
      this.finish();
    } else {
      this.renderLine();
    }
  }

  finish() {
    const cb = this.onComplete;
    this.stop();
    cb?.();
  }

  stop() {
    this.active = false;
    audioManager.popDuck('dialogue');
    if (this.typingTimer) {
      clearInterval(this.typingTimer);
      this.typingTimer = null;
    }
    if (this.keyHandler) {
      window.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = null;
    }
    if (this.el) {
      this.el.remove();
      this.el = null;
    }
    this.onComplete = null;
    inputManager.setBlocked(false);
  }
}
