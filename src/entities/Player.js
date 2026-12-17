import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/gameConfig.js';
import { shouldShakeCamera } from '../config/accessibilityConfig.js';
import { gameState } from '../systems/GameStateManager.js';
import {
  APPRENTICE_FRAME_SIZE,
  APPRENTICE_BODY_WIDTH,
  APPRENTICE_BODY_HEIGHT,
  footGapFor,
  originYFor,
  bodyOffsetYFor
} from '../config/animationConfig.js';
import { audioManager } from '../systems/AudioManager.js';

/**
 * The Apprentice uses a 256px normalized animation sheet. The rendered feet
 * sit a few pixels above the cell bottom, and that gap changes per frame. The
 * controller keeps the physics body's lower edge and the visible feet locked
 * to the same ground line by updating origin/body offset on frame change.
 */
export class Player {
  constructor(scene, x, y) {
    this.scene = scene;
    this.sprite = scene.physics.add.sprite(x, y, 'apprentice_idle', 0);
    this.sprite.setOrigin(0.5, originYFor('apprentice_idle', 0));
    this.sprite.setScale(0.78);
    this.sprite.setDepth(30);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.body.setSize(APPRENTICE_BODY_WIDTH, APPRENTICE_BODY_HEIGHT);
    this.sprite.body.setOffset(
      (APPRENTICE_FRAME_SIZE - APPRENTICE_BODY_WIDTH) / 2,
      bodyOffsetYFor('apprentice_idle', 0)
    );
    this.sprite.refreshBody();

    this.state = 'idle'; // idle | walk | run | jump | fall | land | interact | lantern
    this.actionLockUntil = 0;
    this.wasOnFloor = false;
    this.stepTimer = 0;
    this.slowFactor = 1;
    this.footSurface = 'stone';

    // Warm/cyan dynamic lantern aura around the Apprentice
    this.lanternGlow = scene.add.circle(x, y - 82, 95, 0xf2c96b, 0.14).setDepth(29);
    this.lanternGlow.setVisible(false);

    this.onAnimationFrame = (_animation, frame) => {
      const key = frame?.textureKey || this.sprite.texture.key;
      const index = Number.isInteger(frame?.textureFrame)
        ? frame.textureFrame
        : Number.isInteger(frame?.index) ? frame.index : 0;
      this.applyFootAnchor(key, index);
    };
    this.sprite.on(Phaser.Animations.Events.ANIMATION_UPDATE, this.onAnimationFrame);

    this.playAnimation('apprentice_idle', { force: true });
  }

  get x() {
    return this.sprite.x;
  }

  get y() {
    return this.sprite.y;
  }

  get onFloor() {
    return Boolean(this.sprite.body.blocked.down || this.sprite.body.touching.down);
  }

  applyFootAnchor(textureKey, frameIndex) {
    const springKey = typeof textureKey === 'string' && textureKey.startsWith('apprentice_')
      ? textureKey
      : 'apprentice_idle';
    const originY = originYFor(springKey, frameIndex);
    const offsetY = bodyOffsetYFor(springKey, frameIndex);
    if (Math.abs(this.sprite.originY - originY) < 0.0001 &&
        Math.abs(this.sprite.body.offset.y - offsetY) < 0.01) return;
    this.sprite.setOrigin(0.5, originY);
    this.sprite.body.setOffset((APPRENTICE_FRAME_SIZE - APPRENTICE_BODY_WIDTH) / 2, offsetY);
    this.sprite.refreshBody();
  }

  shakeCamera(durationMs, intensity) {
    if (!shouldShakeCamera(gameState.settings)) return;
    this.scene.cameras.main.shake(durationMs, intensity, false);
  }

  applyCurrentFootAnchor() {
    const frame = this.sprite.anims.currentFrame;
    const key = frame?.textureKey || this.sprite.texture.key;
    const index = Number.isInteger(frame?.textureFrame) ? frame.textureFrame : frame?.index ?? 0;
    this.applyFootAnchor(key, index);
  }

  playAnimation(key, { force = false } = {}) {
    if (!force && this.sprite.anims.isPlaying && this.sprite.anims.currentAnim?.key === key) {
      this.applyCurrentFootAnchor();
      return;
    }
    this.sprite.play(key, true);
    this.applyCurrentFootAnchor();
  }

  setPosition(x, y) {
    this.sprite.body.reset(x, y);
    this.sprite.setPosition(x, y);
    this.sprite.setVelocity(0, 0);
    this.applyCurrentFootAnchor();
    this.updateGlowPosition(false, false);
  }

  triggerInteractAnim(kneel = false) {
    this.actionLockUntil = this.scene.time.now + (kneel ? 460 : 380);
    this.state = 'interact';
    this.sprite.setVelocityX(0);
    this.playAnimation(kneel ? 'apprentice_kneel' : 'apprentice_interact', { force: true });
  }

  triggerLanternAnim() {
    this.actionLockUntil = this.scene.time.now + 520;
    this.state = 'lantern';
    this.sprite.setVelocityX(0);
    this.playAnimation('apprentice_lantern_raise', { force: true });
  }

  update(dtMs, input, context = {}) {
    const now = this.scene.time.now;
    const onFloor = this.onFloor;
    const { hasLantern = false, lanternActive = false, surface = 'stone' } = context;
    this.footSurface = surface;

    if (onFloor && !this.wasOnFloor) {
      if (this.state === 'fall' || this.state === 'jump') {
        audioManager.playLand(surface);
        this.shakeCamera(90, 0.0018);
        this.state = 'land';
        this.playAnimation('apprentice_land', { force: true });
        this.actionLockUntil = Math.max(this.actionLockUntil, now + 140);
      }
    }
    this.wasOnFloor = onFloor;

    if (now < this.actionLockUntil) {
      this.sprite.setVelocityX(0);
      this.stepTimer = 0;
      this.updateGlowPosition(hasLantern, lanternActive);
      return;
    }

    const left = input.isLeft();
    const right = input.isRight();
    const run = input.isRun();
    const moving = left !== right;
    const baseSpeed = run ? GAME_CONFIG.PLAYER_RUN_SPEED : GAME_CONFIG.PLAYER_WALK_SPEED;
    const speed = baseSpeed * this.slowFactor;

    if (moving) {
      this.sprite.setVelocityX(left ? -speed : speed);
      this.sprite.setFlipX(left);
      if (onFloor) {
        let anim = run ? 'apprentice_run' : 'apprentice_walk';
        // The dedicated lantern carry cycle replaces the walk cycle only at
        // walking speed; running keeps the clearer run silhouette.
        if (lanternActive && !run) anim = 'apprentice_lantern_hold';
        this.playAnimation(anim);
        this.state = run ? 'run' : 'walk';
        this.stepTimer += dtMs;
        const stepInterval = run ? 245 : 365;
        if (this.stepTimer >= stepInterval) {
          this.stepTimer = 0;
          audioManager.playFootstep(surface, run);
        }
      }
    } else {
      // Stop the walk/run cycle on the same frame the player stops moving.
      this.sprite.setVelocityX(0);
      this.stepTimer = 0;
      if (onFloor) {
        this.playAnimation(lanternActive ? 'apprentice_lantern_hold' : 'apprentice_idle');
        this.state = 'idle';
      }
    }

    if (input.consumeJump() && onFloor) {
      this.sprite.setVelocityY(GAME_CONFIG.PLAYER_JUMP_VELOCITY);
      this.playAnimation('apprentice_jump_start', { force: true });
      this.state = 'jump';
      audioManager.playJump();
      this.shakeCamera(70, 0.001);
    }

    if (!onFloor) {
      const vy = this.sprite.body.velocity.y;
      if (vy < -35) {
        if (this.state !== 'jump') {
          this.playAnimation('apprentice_jump_air');
          this.state = 'jump';
        }
      } else if (vy > 45) {
        this.playAnimation('apprentice_fall');
        this.state = 'fall';
      }
    }

    this.slowFactor = 1;
    this.updateGlowPosition(hasLantern, lanternActive);
  }

  updateGlowPosition(hasLantern, lanternActive) {
    if (!hasLantern) {
      this.lanternGlow.setVisible(false);
      return;
    }
    this.lanternGlow.setVisible(true);
    const offsetX = this.sprite.flipX ? -26 : 26;
    this.lanternGlow.setPosition(this.sprite.x + offsetX, this.sprite.y - 84);
    if (lanternActive) {
      this.lanternGlow.setFillStyle(0x6ee7f3, 0.23);
      this.lanternGlow.setRadius(185);
    } else {
      this.lanternGlow.setFillStyle(0xf2c96b, 0.12);
      this.lanternGlow.setRadius(72);
    }
  }

  destroy() {
    if (this.onAnimationFrame) {
      this.sprite?.off(Phaser.Animations.Events.ANIMATION_UPDATE, this.onAnimationFrame);
      this.onAnimationFrame = null;
    }
    this.lanternGlow?.destroy();
    this.sprite?.destroy();
  }
}
