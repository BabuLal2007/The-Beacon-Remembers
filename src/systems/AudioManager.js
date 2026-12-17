import { gameState } from './GameStateManager.js';

/**
 * Procedural Web Audio engine for *The Beacon Remembers*.
 *
 * The project was supplied with no audio files, so every cue is synthesised.
 * The mix is built around four working buses (music, ambience, sfx, dialogue)
 * plus a lantern bus, independent duck gains, a master compressor/limiter and
 * a soft-clip stage. Sequences are scheduled against the AudioContext clock,
 * not with chained setTimeout calls, and every long-lived node is tracked so
 * scene changes can release it.
 */
class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.ambientGain = null;
    this.sfxGain = null;
    this.dialogueGain = null;
    this.lanternGain = null;
    this.musicDuck = null;
    this.ambientDuck = null;
    this.sfxDuck = null;
    this.compressor = null;
    this.makeupGain = null;
    this.softClip = null;

    this.activeMusicNodes = [];
    this.activeAmbientNodes = [];
    this.lanternNodes = null;
    this.ambientFadeGain = null;
    this.musicTimer = null;
    this.musicStep = 0;
    this.currentThemeKey = null;
    this.currentChapterTheme = null;
    this.currentAreaId = null;
    this.unlocked = false;
    this.mutedByPause = false;
    this.duckTokens = new Map();
    this.pendingCues = [];
    this.refusedCues = 0;
    this.startedSources = 0;
    this.lastBlipAt = 0;
    this.lastStepKey = null;
    this.stepBags = {
      sand: [92, 104, 116, 88, 126, 99],
      wood: [142, 156, 132, 168, 148, 160],
      stone: [176, 188, 164, 196, 180, 204],
      grass: [124, 136, 118, 142, 130, 150]
    };
    this._gestureBound = false;
    this._noiseBuffer = null;
    this._softClipCurve = null;
  }

  /* ------------------------------------------------------------------ *
   * Context, buses and autoplay handling
   * ------------------------------------------------------------------ */

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      this.masterGain = ctx.createGain();
      this.musicGain = ctx.createGain();
      this.ambientGain = ctx.createGain();
      this.sfxGain = ctx.createGain();
      this.dialogueGain = ctx.createGain();
      this.lanternGain = ctx.createGain();
      this.musicDuck = ctx.createGain();
      this.ambientDuck = ctx.createGain();
      this.sfxDuck = ctx.createGain();

      this.musicGain.connect(this.musicDuck);
      this.ambientGain.connect(this.ambientDuck);
      this.sfxGain.connect(this.sfxDuck);
      this.dialogueGain.connect(this.masterGain);
      this.lanternGain.connect(this.sfxGain);
      this.musicDuck.connect(this.masterGain);
      this.ambientDuck.connect(this.masterGain);
      this.sfxDuck.connect(this.masterGain);

      // Glue compression, limiter-like ratio and a gentle soft clip keep
      // stacked arpeggios from summing without bound.
      this.compressor = ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -12;
      this.compressor.knee.value = 8;
      this.compressor.ratio.value = 10;
      this.compressor.attack.value = 0.004;
      this.compressor.release.value = 0.18;
      this.makeupGain = ctx.createGain();
      this.makeupGain.gain.value = 0.92;
      this.softClip = ctx.createWaveShaper();
      this.softClip.curve = this.getSoftClipCurve();
      this.softClip.oversample = '2x';
      this.masterGain.connect(this.compressor);
      this.compressor.connect(this.makeupGain);
      this.makeupGain.connect(this.softClip);
      this.softClip.connect(ctx.destination);

      this.applySettings(gameState.settings);
      this.applyDuck(true);
    }
    this.bindGestureUnlock();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(() => this.flushPendingCues()).catch(() => {});
    }
    this.unlocked = true;
    return this.ctx;
  }

  bindGestureUnlock() {
    if (this._gestureBound || typeof window === 'undefined') return;
    this._gestureBound = true;
    const unlock = () => this.unlockAudio();
    ['pointerdown', 'touchstart', 'keydown'].forEach((type) => {
      window.addEventListener(type, unlock, { passive: true });
    });
    window.addEventListener('visibilitychange', () => {
      if (!document.hidden) this.unlockAudio();
    });
  }

  unlockAudio() {
    const ctx = this.ensureContext();
    if (!ctx) {
      this.lastUnlockError = 'Web Audio is unavailable in this browser.';
      return false;
    }
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => this.flushPendingCues()).catch((err) => {
        this.lastUnlockError = String(err?.message || err);
      });
    } else {
      this.flushPendingCues();
    }
    return true;
  }

  getSoftClipCurve() {
    if (this._softClipCurve) return this._softClipCurve;
    const n = 1024;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / (n - 1) - 1;
      curve[i] = Math.tanh(x * 1.25) / Math.tanh(1.25);
    }
    this._softClipCurve = curve;
    return curve;
  }

  getNoiseBuffer() {
    const ctx = this.ctx;
    if (!ctx) return null;
    if (this._noiseBuffer) return this._noiseBuffer;
    const len = Math.floor(ctx.sampleRate * 4);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.025 * white) / 1.025;
      data[i] = lastOut * 2.8;
    }
    this._noiseBuffer = buffer;
    return buffer;
  }

  applySettings(settings = gameState.settings) {
    if (!this.ctx || !settings) return;
    const now = this.ctx.currentTime;
    const master = this.mutedByPause ? settings.masterVolume * 0.22 : settings.masterVolume;
    this.masterGain.gain.setTargetAtTime(master, now, 0.08);
    this.musicGain.gain.setTargetAtTime(settings.musicVolume * 0.34, now, 0.08);
    this.ambientGain.gain.setTargetAtTime(settings.ambientVolume * 0.30, now, 0.08);
    this.sfxGain.gain.setTargetAtTime(settings.sfxVolume * 0.52, now, 0.05);
    this.dialogueGain.gain.setTargetAtTime((settings.dialogueVolume ?? 0.85) * 0.40, now, 0.05);
    this.lanternGain.gain.setTargetAtTime(0.7, now, 0.05);
    this.applyDuck();
  }

  setPaused(paused) {
    this.mutedByPause = Boolean(paused);
    this.applySettings(gameState.settings);
  }

  duckMode() {
    if (this.duckTokens.has('cinematic')) return 'cinematic';
    if (this.duckTokens.has('dialogue')) return 'dialogue';
    return 'normal';
  }

  applyDuck(immediate = false) {
    if (!this.ctx || !this.musicDuck) return;
    const now = this.ctx.currentTime;
    const mode = this.duckMode();
    const targets = mode === 'cinematic'
      ? { music: 0.28, ambient: 0.32, sfx: 0.48 }
      : mode === 'dialogue'
        ? { music: 0.48, ambient: 0.58, sfx: 0.72 }
        : { music: 1, ambient: 1, sfx: 1 };
    const tau = immediate ? 0.01 : mode === 'normal' ? 0.45 : 0.12;
    this.musicDuck.gain.setTargetAtTime(targets.music, now, tau);
    this.ambientDuck.gain.setTargetAtTime(targets.ambient, now, tau);
    this.sfxDuck.gain.setTargetAtTime(targets.sfx, now, tau);
  }

  pushDuck(token, mode) {
    this.duckTokens.set(token, mode);
    this.applyDuck();
  }

  popDuck(token) {
    if (!this.duckTokens.delete(token)) return;
    this.applyDuck();
  }

  /* ------------------------------------------------------------------ *
   * Scheduled synthesis helpers
   * ------------------------------------------------------------------ */

  queueCue(args) {
    this.refusedCues += 1;
    if (this.pendingCues.length < 12) this.pendingCues.push(args);
    this.unlockAudio();
  }

  flushPendingCues() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const cues = this.pendingCues.splice(0, 12);
    for (const args of cues) this.playToneNow(...args);
  }

  playTone(freq, duration = 0.16, type = 'sine', gainVal = 0.25, dest = 'sfx', glideTo = null, delay = 0, options = {}) {
    const args = [freq, duration, type, gainVal, dest, glideTo, delay, options];
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') {
      this.queueCue(args);
      return;
    }
    this.playToneNow(...args);
  }

  playToneNow(freq, duration, type, gainVal, dest, glideTo, delay, options) {
    const ctx = this.ctx;
    const when = ctx.currentTime + Math.max(0, delay);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, glideTo), when + duration);
    const attack = options.attack ?? 0.015;
    const peak = Math.max(0.0001, gainVal);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    osc.connect(g);
    const target = dest === 'dialogue' ? this.dialogueGain : dest === 'lantern' ? this.lanternGain : this.sfxGain;
    g.connect(target);
    osc.start(when);
    osc.stop(when + duration + 0.03);
    this.startedSources += 1;
  }

  playNoise(duration = 0.06, gainVal = 0.08, filterFreq = 900, dest = 'sfx', delay = 0) {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') {
      this.queueCue([null, duration, 'noise', gainVal, dest, filterFreq, delay]);
      return;
    }
    const buffer = this.getNoiseBuffer();
    if (!buffer) return;
    const when = ctx.currentTime + Math.max(0, delay);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 0.9;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(gainVal, when + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(dest === 'lantern' ? this.lanternGain : this.sfxGain);
    src.start(when, Math.random() * 3);
    src.stop(when + duration + 0.03);
    this.startedSources += 1;
  }

  playSequence(freqs, { step = 0.08, duration = 0.32, type = 'sine', gainVal = 0.16, glideTo = null, dest = 'sfx' } = {}) {
    freqs.forEach((freq, i) => {
      this.playTone(freq, duration, type, gainVal, dest, glideTo, i * step);
    });
  }

  /* ------------------------------------------------------------------ *
   * Music and ambience
   * ------------------------------------------------------------------ */

  themeFor(chapterId, areaId = null) {
    const chapterThemes = {
      0: { scale: [220, 261.63, 329.63, 392, 440], motif: [0, 2, 4, 1, 3, 2], tempoMs: 4200, wave: 'sine', filter: 320, lfo: 0.10 },
      1: { scale: [196, 233.08, 293.66, 349.23, 392], motif: [0, 1, 3, 2, 4, 1], tempoMs: 3600, wave: 'triangle', filter: 350, lfo: 0.12 },
      2: { scale: [174.61, 220, 261.63, 329.63, 392], motif: [0, 2, 3, 4, 2, 1], tempoMs: 3400, wave: 'sine', filter: 290, lfo: 0.10 },
      3: { scale: [164.81, 196, 246.94, 293.66, 329.63], motif: [0, 3, 1, 4, 2, 0], tempoMs: 3000, wave: 'triangle', filter: 540, lfo: 0.22 },
      4: { scale: [220, 277.18, 329.63, 415.3, 440], motif: [0, 2, 4, 3, 1, 4], tempoMs: 3300, wave: 'sine', filter: 380, lfo: 0.13 },
      5: { scale: [261.63, 329.63, 392, 523.25, 659.25], motif: [0, 1, 3, 4, 2, 3], tempoMs: 5200, wave: 'sine', filter: 300, lfo: 0.08 }
    };
    const theme = { ...(chapterThemes[chapterId] || chapterThemes[1]) };
    const areaMods = {
      main_menu: { wave: 'sine', tempoMs: 4600 },
      chapter_select: { wave: 'triangle', tempoMs: 4300, filter: 300 },
      shore_beach: { wave: 'sine', filter: 420, motif: [0, 2, 3, 4, 1, 2] },
      memory_chamber: { wave: 'triangle', tempoMs: 4100, filter: 220 },
      broken_pier: { wave: 'triangle', filter: 520, lfo: 0.16 },
      village_square: { wave: 'sine', tempoMs: 3600 },
      cottage_ext: { wave: 'triangle', tempoMs: 3900, filter: 330 },
      keeper_study: { wave: 'sine', tempoMs: 4200, filter: 240 },
      memory_courtyard: { wave: 'sine', tempoMs: 3800, filter: 360 },
      storm_terrace: { wave: 'sawtooth', filter: 620, lfo: 0.24 },
      broken_bridge: { wave: 'triangle', filter: 580, lfo: 0.20 },
      cliff_ruins: { wave: 'triangle', tempoMs: 3200, filter: 460 },
      lighthouse_approach: { wave: 'sine', filter: 440, tempoMs: 3500 },
      lighthouse_door: { wave: 'triangle', filter: 260, tempoMs: 3900 },
      entry_hall: { wave: 'sine', filter: 280, tempoMs: 4100 },
      upper_stairs: { wave: 'triangle', filter: 340, tempoMs: 3600 },
      lens_room: { wave: 'sine', filter: 320, tempoMs: 4800 },
      ending: { wave: 'sine', tempoMs: 5600, filter: 300 }
    };
    return areaId && areaMods[areaId] ? { ...theme, ...areaMods[areaId] } : theme;
  }

  startAmbience(chapterId, areaId = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const themeKey = `${chapterId}:${areaId || 'chapter'}`;
    if (this.currentThemeKey === themeKey && ctx.state === 'running') return;

    this.stopAllLoops(true);
    this.currentThemeKey = themeKey;
    this.currentChapterTheme = chapterId;
    this.currentAreaId = areaId;
    const theme = this.themeFor(chapterId, areaId);

    // Independent ambience bed: filtered noise with a slow, area-specific LFO.
    const buffer = this.getNoiseBuffer();
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = theme.filter;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = theme.lfo;
    lfoGain.gain.value = chapterId === 3 ? 210 : 120;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    const fade = ctx.createGain();
    fade.gain.setValueAtTime(0.0001, ctx.currentTime);
    fade.gain.exponentialRampToValueAtTime(0.45, ctx.currentTime + 1.4);
    noise.connect(filter);
    filter.connect(fade);
    fade.connect(this.ambientGain);
    noise.start();
    lfo.start();
    this.activeAmbientNodes.push(noise, lfo, filter, lfoGain, fade);
    this.ambientFadeGain = fade;

    // Music is sequenced on the AudioContext clock; the interval is only a
    // look-ahead wake-up and is cleared by stopAllLoops().
    this.musicStep = 0;
    this.schedulePadNote(theme, 0);
    this.musicTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.mutedByPause) return;
      this.schedulePadNote(theme, 0);
    }, theme.tempoMs);
  }

  schedulePadNote(theme, delay) {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const when = ctx.currentTime + Math.max(0, delay);
    const idx = theme.motif[this.musicStep % theme.motif.length];
    const freq = theme.scale[idx % theme.scale.length];
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const third = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = theme.wave;
    sub.type = 'triangle';
    third.type = 'sine';
    osc.frequency.setValueAtTime(freq, when);
    sub.frequency.setValueAtTime(freq * 0.5, when);
    third.frequency.setValueAtTime(theme.scale[(idx + 2) % theme.scale.length] * 2, when);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.12, when + 0.9);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 4.4);
    osc.connect(g);
    sub.connect(g);
    third.connect(g);
    g.connect(this.musicGain);
    osc.start(when);
    sub.start(when);
    third.start(when);
    osc.stop(when + 4.6);
    sub.stop(when + 4.6);
    third.stop(when + 4.6);
    this.activeMusicNodes.push(osc, sub, third, g);
    this.startedSources += 3;
    this.musicStep += 1;
  }

  stopAmbientBed(fade = false) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (fade && this.ambientFadeGain) {
      this.ambientFadeGain.gain.cancelScheduledValues(now);
      this.ambientFadeGain.gain.setTargetAtTime(0.0001, now, 0.22);
    }
    const stopAt = fade ? now + 1.1 : now;
    for (const node of this.activeAmbientNodes) {
      try {
        if (typeof node.stop === 'function') node.stop(stopAt);
        else if (typeof node.disconnect === 'function' && !fade) node.disconnect();
      } catch {}
    }
    this.activeAmbientNodes = [];
    this.ambientFadeGain = null;
  }

  stopAllLoops(fade = false) {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.stopAmbientBed(fade);
    const now = this.ctx?.currentTime ?? 0;
    for (const node of this.activeMusicNodes) {
      try {
        if (typeof node.stop === 'function' && !fade) node.stop(now);
        else if (typeof node.disconnect === 'function' && !fade) node.disconnect();
      } catch {}
    }
    // Fading music pads is handled by their own long envelopes; stopping their
    // scheduled oscillators early would click, so only detach them on demand.
    this.activeMusicNodes = [];
    this.currentThemeKey = null;
    this.currentChapterTheme = null;
    this.currentAreaId = null;
    this.stopLanternHum();
  }

  /* ------------------------------------------------------------------ *
   * Lantern identity
   * ------------------------------------------------------------------ */

  setLanternHum(active) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (active && !this.lanternNodes) {
      const osc = ctx.createOscillator();
      const shimmer = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sine';
      shimmer.type = 'triangle';
      osc.frequency.value = 174.61;
      shimmer.frequency.value = 523.25;
      filter.type = 'bandpass';
      filter.frequency.value = 980;
      filter.Q.value = 1.4;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 0.35);
      osc.connect(filter);
      shimmer.connect(filter);
      filter.connect(gain);
      gain.connect(this.lanternGain);
      osc.start();
      shimmer.start();
      this.lanternNodes = { osc, shimmer, filter, gain };
      this.startedSources += 2;
    } else if (!active && this.lanternNodes) {
      const { osc, shimmer, gain } = this.lanternNodes;
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0.0001, now, 0.12);
      try {
        osc.stop(now + 0.55);
        shimmer.stop(now + 0.55);
      } catch {}
      this.lanternNodes = null;
    }
  }

  updateLanternCharge(chargeRatio) {
    if (!this.lanternNodes || !this.ctx) return;
    const ratio = Math.max(0, Math.min(1, chargeRatio));
    const now = this.ctx.currentTime;
    this.lanternNodes.filter.frequency.setTargetAtTime(620 + ratio * 1100, now, 0.2);
    this.lanternNodes.gain.gain.setTargetAtTime(0.045 + ratio * 0.075, now, 0.2);
  }

  stopLanternHum() {
    this.setLanternHum(false);
  }

  playLanternActivate(active) {
    this.setLanternHum(Boolean(active));
    if (active) {
      this.playTone(392, 0.28, 'sine', 0.22, 'lantern', 587.33);
      this.playTone(784, 0.34, 'triangle', 0.13, 'lantern', null, 0.09);
      this.playNoise(0.22, 0.06, 1600, 'lantern', 0.04);
    } else {
      this.playTone(440, 0.22, 'sine', 0.16, 'lantern', 261.63);
    }
  }

  playLanternLow() {
    this.playTone(196, 0.24, 'sine', 0.12, 'lantern', 164.81);
  }

  playLanternRecharge() {
    this.playSequence([349.23, 440, 523.25], { step: 0.07, duration: 0.24, type: 'triangle', gainVal: 0.09, dest: 'lantern' });
  }

  /* ------------------------------------------------------------------ *
   * Gameplay, UI and cinematic cues
   * ------------------------------------------------------------------ */

  pickStep(surface) {
    const bag = this.stepBags[surface] || this.stepBags.stone;
    let value = bag[Math.floor(Math.random() * bag.length)];
    if (value === this.lastStepKey) value = bag[Math.floor(Math.random() * bag.length)];
    this.lastStepKey = value;
    return value;
  }

  playFootstep(surface = 'stone', run = false) {
    const base = this.pickStep(surface);
    const duration = run ? 0.055 : 0.075;
    const gain = run ? 0.13 : 0.09;
    this.playNoise(duration, surface === 'sand' ? gain * 0.9 : gain * 0.55, base * 2.4);
    this.playTone(base + (run ? 18 : 0), duration, 'triangle', gain * 0.65);
  }

  playJump() {
    this.playTone(210, 0.14, 'sine', 0.16, 'sfx', 360);
    this.playNoise(0.08, 0.04, 700);
  }

  playLand(surface = 'stone') {
    const base = surface === 'sand' ? 96 : surface === 'wood' ? 136 : 158;
    this.playNoise(0.11, 0.12, base * 2.2);
    this.playTone(base, 0.1, 'triangle', 0.17, 'sfx', base * 0.6);
  }

  playUiClick() {
    this.playTone(540, 0.07, 'sine', 0.14, 'sfx', 660);
  }

  playUiConfirm() {
    this.playSequence([523.25, 659.25], { step: 0.055, duration: 0.14, gainVal: 0.12 });
  }

  playUiBack() {
    this.playTone(440, 0.09, 'sine', 0.11, 'sfx', 330);
  }

  playLanternScan() {
    this.playSequence([523.25, 783.99], { step: 0.09, duration: 0.3, type: 'sine', gainVal: 0.14, glideTo: 1046.5 });
    this.playNoise(0.18, 0.04, 2200);
  }

  playMemoryScan() {
    this.playSequence([523.25, 659.25], { step: 0.09, duration: 0.35, type: 'sine', gainVal: 0.15, glideTo: 1046.5 });
  }

  playMemoryCapture() {
    this.playSequence([523.25, 659.25, 783.99, 1046.5], { step: 0.075, duration: 0.32, gainVal: 0.14 });
  }

  playReconstruct() {
    this.playSequence([261.63, 329.63, 392, 523.25, 659.25, 783.99], {
      step: 0.08, duration: 0.42, type: 'triangle', gainVal: 0.13
    });
  }

  playPuzzleFail() {
    this.playTone(220, 0.22, 'sawtooth', 0.1, 'sfx', 146.83);
    this.playNoise(0.09, 0.035, 420);
  }

  playMothChime() {
    this.playTone(880 + Math.random() * 180, 0.22, 'sine', 0.11, 'sfx', 1174);
  }

  playEchoPulse() {
    this.playTone(110, 0.55, 'triangle', 0.18, 'sfx', 82);
    this.playNoise(0.4, 0.05, 260);
  }

  playDialogueBlip(speaker = 'Apprentice') {
    const ctx = this.ctx;
    const now = ctx?.currentTime ?? 0;
    if (now - this.lastBlipAt < 0.055) return;
    this.lastBlipAt = now;
    const pitch = String(speaker).includes('Keeper') ? 195
      : String(speaker).includes('Moth') ? 760
        : String(speaker).includes('Echo') ? 130 : 320;
    this.playTone(pitch + (Math.random() - 0.5) * 22, 0.05, 'sine', 0.1, 'dialogue');
  }

  beginCinematic() {
    this.pushDuck('cinematic', 'cinematic');
    this.playSequence([196, 293.66, 392], { step: 0.12, duration: 1.1, type: 'sine', gainVal: 0.11 });
    this.playNoise(0.7, 0.05, 700);
  }

  endCinematic() {
    this.popDuck('cinematic');
    this.playUiConfirm();
  }

  getDebugInfo() {
    return {
      contextState: this.ctx?.state || 'none',
      unlocked: this.unlocked,
      refusedCues: this.refusedCues,
      pendingCues: this.pendingCues.length,
      startedSources: this.startedSources,
      themeKey: this.currentThemeKey,
      chapter: this.currentChapterTheme,
      area: this.currentAreaId,
      duckMode: this.duckMode(),
      lanternHum: Boolean(this.lanternNodes),
      lastUnlockError: this.lastUnlockError || null
    };
  }
}

export const audioManager = new AudioManager();
