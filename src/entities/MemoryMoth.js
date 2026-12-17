import { audioManager } from '../systems/AudioManager.js';

export class MemoryMoth {
  constructor(scene, x, y) {
    this.scene = scene;
    this.sprite = scene.add.sprite(x, y, 'moth_fly', 0)
      .setScale(0.32)
      .setDepth(42);
    this.sprite.play('moth_fly');

    this.glow = scene.add.circle(x, y, 28, 0x6ee7f3, 0.2).setDepth(41);
    this.bobTime = 0;
    this.guideTarget = null;
    this.chimeCooldown = 0;
    this.visible = true;
  }

  setVisible(flag) {
    this.visible = flag;
    this.sprite.setVisible(flag);
    this.glow.setVisible(flag);
  }

  setGuideTarget(target) {
    if (target && (!this.guideTarget || target.id !== this.guideTarget.id)) {
      if (this.chimeCooldown <= 0 && this.visible) {
        audioManager.playMothChime();
        this.chimeCooldown = 4500;
      }
    }
    this.guideTarget = target;
  }

  update(dtMs, playerX, playerY, playerFlipX) {
    if (!this.visible) return;
    this.bobTime += dtMs * 0.004;
    if (this.chimeCooldown > 0) this.chimeCooldown -= dtMs;

    let desiredX = playerX + (playerFlipX ? 54 : -54);
    let desiredY = playerY - 128 + Math.sin(this.bobTime) * 11;

    if (this.guideTarget) {
      // Hover between player and clue, leaning toward the clue
      const dx = this.guideTarget.x - playerX;
      const dist = Math.abs(dx);
      if (dist < 420 && dist > 30) {
        desiredX = this.guideTarget.x - Math.sign(dx) * 36;
        desiredY = (this.guideTarget.y - 78) + Math.sin(this.bobTime * 1.4) * 14;
      }
    }

    const lerp = Math.min(1, dtMs * 0.0045);
    const nx = this.sprite.x + (desiredX - this.sprite.x) * lerp;
    const ny = this.sprite.y + (desiredY - this.sprite.y) * lerp;
    this.sprite.setFlipX(nx < this.sprite.x - 0.5);
    this.sprite.setPosition(nx, ny);
    this.glow.setPosition(nx, ny);
    this.glow.setAlpha(this.guideTarget ? 0.34 : 0.18);
  }

  destroy() {
    this.glow?.destroy();
    this.sprite?.destroy();
  }
}
