export class KeeperNPC {
  constructor(scene, x, y, pose = 'keeper_cane') {
    this.scene = scene;
    this.sprite = scene.add.image(x, y, pose).setOrigin(0.5, 1).setScale(0.74).setDepth(26);
    this.baseScale = 0.74;
    this.talked = false;

    // Gentle idle breathing tween (only documented static pose available in Batch 01)
    this.breathTween = scene.tweens.add({
      targets: this.sprite,
      scaleY: this.baseScale * 1.018,
      duration: 2100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.indicator = scene.add.image(x, y - 196, 'obj_memory_orb')
      .setScale(0.28)
      .setAlpha(0.85)
      .setDepth(27);

    this.indicatorTween = scene.tweens.add({
      targets: this.indicator,
      y: y - 208,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  setPose(poseKey) {
    if (this.scene.textures.exists(poseKey)) {
      this.sprite.setTexture(poseKey);
    }
  }

  faceTarget(targetX) {
    this.sprite.setFlipX(targetX < this.sprite.x);
  }

  setIndicatorVisible(vis) {
    this.indicator.setVisible(vis);
  }

  destroy() {
    this.breathTween?.stop();
    this.indicatorTween?.stop();
    this.indicator?.destroy();
    this.sprite?.destroy();
  }
}
