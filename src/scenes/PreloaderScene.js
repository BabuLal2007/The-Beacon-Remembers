import Phaser from 'phaser';
import { ASSETS } from '../config/assetsManifest.js';

export class PreloaderScene extends Phaser.Scene {
  constructor() {
    super('PreloaderScene');
    this.loadingEl = null;
    this.loadingFill = null;
    this.loadingPercent = null;
    this.loadingError = null;
    this.failedAssets = [];
  }

  preload() {
    const { width, height } = this.scale;
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x09111a);
    bg.setDepth(0);

    // Phaser text remains a canvas-only fallback; the responsive DOM layer
    // below is the readable loading UI on phones and short landscape screens.
    const title = this.add.text(width / 2, height * 0.36, 'THE BEACON REMEMBERS', {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '40px',
      color: '#f2d48f',
      letterSpacing: 4
    }).setOrigin(0.5);

    const sub = this.add.text(width / 2, height * 0.44, 'Gathering forgotten fragments...', {
      fontFamily: 'Cormorant Garamond, Georgia, serif',
      fontSize: '22px',
      color: '#9eb0c2'
    }).setOrigin(0.5);

    const barW = 460;
    const barH = 14;
    this.add.rectangle(width / 2, height * 0.55, barW + 6, barH + 6, 0x0d1926)
      .setStrokeStyle(1.5, 0xd4af63);
    const fill = this.add.rectangle(width / 2 - barW / 2, height * 0.55, 4, barH, 0x6ee7f3)
      .setOrigin(0, 0.5);
    const pctText = this.add.text(width / 2, height * 0.61, '0%', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '14px',
      color: '#d4af63'
    }).setOrigin(0.5);

    this.mountLoadingLayer();

    this.load.on('progress', (val) => {
      fill.width = Math.max(4, barW * val);
      pctText.setText(`${Math.round(val * 100)}%`);
      this.setLoadingProgress(val);
    });

    this.load.on('loaderror', (fileObj) => {
      this.failedAssets.push(fileObj?.key || fileObj?.url || 'unknown asset');
      console.warn('[Preloader] Missing or failed asset:', fileObj?.key, fileObj?.url);
      if (this.loadingError) {
        this.loadingError.textContent = `${this.failedAssets.length} asset(s) failed to load. The game will continue with fallbacks where available.`;
      }
    });

    // Load verified spritesheets
    for (const s of ASSETS.spritesheets) {
      this.load.spritesheet(s.key, s.path, {
        frameWidth: s.frameWidth,
        frameHeight: s.frameHeight
      });
    }

    // Load verified images
    for (const [key, path] of Object.entries(ASSETS.images)) {
      this.load.image(key, path);
    }

    this.load.once('complete', () => {
      title.setText('THE BEACON REMEMBERS');
      sub.setText('Ready');
      this.setLoadingProgress(1, true);
    });
  }

  mountLoadingLayer() {
    const overlay = typeof document !== 'undefined' ? document.getElementById('ui-overlay') : null;
    if (!overlay) return;
    overlay.querySelector('.loading-screen')?.remove();

    const el = document.createElement('div');
    el.className = 'loading-screen';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-label', 'Loading The Beacon Remembers');
    el.innerHTML = `
      <div class="loading-title">THE BEACON REMEMBERS</div>
      <div class="loading-subtitle" data-role="loading-subtitle">Gathering forgotten fragments...</div>
      <div class="loading-bar"><div class="loading-bar-fill" data-role="loading-fill"></div></div>
      <div class="loading-percent" data-role="loading-percent">0%</div>
      <div class="loading-error" data-role="loading-error" aria-live="assertive"></div>
    `;
    overlay.appendChild(el);
    this.loadingEl = el;
    this.loadingFill = el.querySelector('[data-role="loading-fill"]');
    this.loadingPercent = el.querySelector('[data-role="loading-percent"]');
    this.loadingError = el.querySelector('[data-role="loading-error"]');
  }

  setLoadingProgress(value, ready = false) {
    const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
    if (this.loadingFill) this.loadingFill.style.width = `${Math.max(2, pct)}%`;
    if (this.loadingPercent) this.loadingPercent.textContent = `${pct}%`;
    const subtitle = this.loadingEl?.querySelector('[data-role="loading-subtitle"]');
    if (subtitle && ready) subtitle.textContent = this.failedAssets.length ? 'Ready with missing assets' : 'Ready';
  }

  create() {
    this.registerAnimations();
    const fontsReady = typeof document !== 'undefined' && document.fonts?.ready
      ? document.fonts.ready
      : Promise.resolve();
    fontsReady.finally(() => {
      this.loadingEl?.remove();
      this.loadingEl = null;
    });
    this.scene.start('MainMenuScene');
  }

  registerAnimations() {
    const anims = this.anims;
    const ensureAnim = (key, spriteKey, start, end, frameRate, repeat) => {
      if (anims.exists(key) || !this.textures.exists(spriteKey)) return;
      anims.create({
        key,
        frames: anims.generateFrameNumbers(spriteKey, { start, end }),
        frameRate,
        repeat
      });
    };

    // Apprentice animations
    ensureAnim('apprentice_idle', 'apprentice_idle', 0, 7, 6, -1);
    ensureAnim('apprentice_walk', 'apprentice_walk', 0, 7, 10, -1);
    ensureAnim('apprentice_run', 'apprentice_run', 0, 7, 13, -1);
    ensureAnim('apprentice_jump_start', 'apprentice_jump', 0, 4, 14, 0);
    ensureAnim('apprentice_jump_air', 'apprentice_jump', 4, 6, 8, -1);
    ensureAnim('apprentice_fall', 'apprentice_jump', 7, 9, 10, -1);
    ensureAnim('apprentice_land', 'apprentice_jump', 10, 11, 12, 0);
    ensureAnim('apprentice_interact', 'apprentice_actions', 0, 1, 8, 0);
    ensureAnim('apprentice_kneel', 'apprentice_actions', 6, 7, 6, 0);
    ensureAnim('apprentice_lantern_raise', 'apprentice_lantern', 0, 9, 12, 0);
    ensureAnim('apprentice_lantern_hold', 'apprentice_lantern', 6, 9, 6, -1);

    // Memory Moth
    ensureAnim('moth_fly', 'moth_fly', 0, 7, 12, -1);

    // Drowned Echo
    ensureAnim('echo_float', 'echo_float', 0, 7, 8, -1);
    ensureAnim('echo_stalk', 'echo_actions', 4, 5, 6, -1);
    ensureAnim('echo_recoil', 'echo_actions', 6, 7, 6, 0);

    // VFX sequences
    ensureAnim('fx_memory_ring', 'vfx_memory_ring', 0, 7, 14, 0);
    ensureAnim('fx_beacon_flare', 'vfx_beacon_flare', 0, 7, 10, 0);
    ensureAnim('fx_gear_reconstruct', 'vfx_gear_reconstruct', 0, 11, 10, 0);
    ensureAnim('fx_gear_dissolve', 'vfx_gear_dissolve', 0, 7, 8, 0);
  }
}
