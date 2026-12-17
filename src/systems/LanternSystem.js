import { GAME_CONFIG } from '../config/gameConfig.js';
import { gameState } from './GameStateManager.js';
import { audioManager } from './AudioManager.js';

export class LanternSystem {
  constructor(scene) {
    this.scene = scene;
    this.scanCooldown = 0;
    this.lowChargeWarned = false;
    this.wasRecharging = false;
  }

  canUse() {
    return Boolean(gameState.state.hasLantern);
  }

  isActive() {
    return Boolean(gameState.state.hasLantern && gameState.state.lanternActive && gameState.state.lanternCharge > 0);
  }

  toggle(player) {
    if (!this.canUse()) return false;
    const next = !gameState.state.lanternActive;
    if (next && gameState.state.lanternCharge < 8) {
      audioManager.playPuzzleFail();
      return false;
    }
    gameState.state.lanternActive = next;
    audioManager.playLanternActivate(next);

    if (next) {
      this.lowChargeWarned = false;
      player.triggerLanternAnim();
      this.emitScanPulse(player.x, player.y - 80);
    }
    gameState.notify();
    return next;
  }

  emitScanPulse(x, y) {
    if (this.scanCooldown > this.scene.time.now) return;
    this.scanCooldown = this.scene.time.now + 450;
    audioManager.playMemoryScan();

    if (this.scene.textures.exists('vfx_memory_ring')) {
      const ring = this.scene.add.sprite(x, y, 'vfx_memory_ring', 0)
        .setScale(1.7)
        .setAlpha(0.88)
        .setDepth(53);
      ring.play('fx_memory_ring');
      ring.once('animationcomplete', () => ring.destroy());
    }
  }

  playFlare(x, y) {
    if (this.scene.textures.exists('vfx_beacon_flare')) {
      const flare = this.scene.add.sprite(x, y, 'vfx_beacon_flare', 0)
        .setScale(1.4)
        .setDepth(54);
      flare.play('fx_beacon_flare');
      flare.once('animationcomplete', () => flare.destroy());
    }
  }

  playGearReconstruct(x, y) {
    if (this.scene.textures.exists('vfx_gear_reconstruct')) {
      const gearFx = this.scene.add.sprite(x, y, 'vfx_gear_reconstruct', 0)
        .setScale(1.25)
        .setDepth(54);
      gearFx.play('fx_gear_reconstruct');
      gearFx.once('animationcomplete', () => gearFx.destroy());
    }
  }

  update(dtMs, player, interactables) {
    if (!this.canUse()) return;
    const dtSec = dtMs / 1000;

    if (gameState.state.lanternActive) {
      gameState.state.lanternCharge = Math.max(0, gameState.state.lanternCharge - GAME_CONFIG.LANTERN_DRAIN_PER_SEC * dtSec);
      audioManager.updateLanternCharge(gameState.state.lanternCharge / GAME_CONFIG.LANTERN_MAX_CHARGE);
      if (gameState.state.lanternCharge <= 16 && !this.lowChargeWarned) {
        this.lowChargeWarned = true;
        audioManager.playLanternLow();
      }
      if (gameState.state.lanternCharge <= 0) {
        gameState.state.lanternActive = false;
        audioManager.playLanternActivate(false);
        gameState.notify();
      }
      this.wasRecharging = false;
    } else if (gameState.state.lanternCharge < GAME_CONFIG.LANTERN_MAX_CHARGE) {
      if (!this.wasRecharging) audioManager.playLanternRecharge();
      this.wasRecharging = true;
      gameState.state.lanternCharge = Math.min(
        GAME_CONFIG.LANTERN_MAX_CHARGE,
        gameState.state.lanternCharge + GAME_CONFIG.LANTERN_RECHARGE_PER_SEC * dtSec
      );
    } else {
      this.wasRecharging = false;
      this.lowChargeWarned = false;
    }

    // Reveal or conceal hidden memory traces based on distance and lantern state
    const active = this.isActive();
    for (const item of interactables) {
      if (!item.sprite) continue;
      if (item.def.hiddenUntilLantern && !item.collected) {
        const dist = Math.hypot(player.x - item.def.x, (player.y - 60) - item.def.y);
        const revealed = active && dist <= GAME_CONFIG.LANTERN_SCAN_RADIUS;
        item.revealed = revealed;
        item.sprite.setVisible(revealed);
        if (revealed) {
          item.sprite.setAlpha(0.75 + Math.sin(this.scene.time.now * 0.008) * 0.25);
        }
      }
    }
  }
}
