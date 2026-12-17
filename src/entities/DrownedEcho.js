import { audioManager } from '../systems/AudioManager.js';

export class DrownedEcho {
  constructor(scene, x, y, minX, maxX, id = 'echo_1') {
    this.scene = scene;
    this.id = id;
    this.minX = minX;
    this.maxX = maxX;
    this.baseY = y;
    this.dir = 1;
    this.speed = 68;
    this.pacified = false;
    this.recoilUntil = 0;
    this.pulseTimer = 0;

    this.sprite = scene.add.sprite(x, y, 'echo_float', 0)
      .setOrigin(0.5, 1)
      .setScale(0.84)
      .setAlpha(0.86)
      .setDepth(28);
    this.sprite.play('echo_float');

    this.aura = scene.add.circle(x, y - 92, 82, 0x3b7a8c, 0.22).setDepth(27);
  }

  pacify() {
    if (this.pacified) return;
    this.pacified = true;
    this.sprite.play('echo_recoil', true);
    audioManager.playMemoryCapture();
    this.scene.tweens.add({
      targets: [this.sprite, this.aura],
      alpha: 0,
      y: '-=36',
      duration: 1200,
      ease: 'Sine.easeOut',
      onComplete: () => {
        this.sprite.setVisible(false);
        this.aura.setVisible(false);
      }
    });
  }

  update(dtMs, player, lanternActive) {
    if (this.pacified) return;
    const now = this.scene.time.now;
    const dtSec = dtMs / 1000;
    const dist = Math.hypot(player.x - this.sprite.x, (player.y - 70) - (this.sprite.y - 80));

    // React to active Memory Lantern beam
    if (lanternActive && dist < 210) {
      if (now > this.recoilUntil) {
        this.recoilUntil = now + 950;
        this.sprite.play('echo_recoil', true);
        audioManager.playEchoPulse();
      }
      // Drift gently back away from the lantern light
      const away = Math.sign(this.sprite.x - player.x) || 1;
      this.sprite.x = Math.min(this.maxX, Math.max(this.minX, this.sprite.x + away * 120 * dtSec));
    } else if (now > this.recoilUntil) {
      if (this.sprite.anims.currentAnim?.key !== 'echo_float') {
        this.sprite.play('echo_float', true);
      }
      this.sprite.x += this.dir * this.speed * dtSec;
      if (this.sprite.x >= this.maxX) {
        this.sprite.x = this.maxX;
        this.dir = -1;
      } else if (this.sprite.x <= this.minX) {
        this.sprite.x = this.minX;
        this.dir = 1;
      }
      this.sprite.setFlipX(this.dir < 0);
    }

    const floatOffset = Math.sin(now * 0.0025) * 8;
    this.sprite.y = this.baseY + floatOffset;
    this.aura.setPosition(this.sprite.x, this.sprite.y - 90);

    // Non-combat atmospheric tension: chilled slow & eerie pulse if unshielded near Echo
    if (dist < 105 && !lanternActive) {
      player.slowFactor = 0.55;
      this.pulseTimer += dtMs;
      if (this.pulseTimer > 1500) {
        this.pulseTimer = 0;
        audioManager.playEchoPulse();
      }
    }
  }

  destroy() {
    this.aura?.destroy();
    this.sprite?.destroy();
  }
}
