import { CHAPTER_1_AREAS } from './Chapter1Shore.js';
import { CHAPTER_2_AREAS } from './Chapter2Village.js';
import { CHAPTER_3_AREAS } from './Chapter3Passage.js';
import { CHAPTER_4_AREAS } from './Chapter4Beacon.js';
import { GAME_CONFIG } from '../config/gameConfig.js';
import { shouldReduceEffects } from '../config/accessibilityConfig.js';
import { gameState } from '../systems/GameStateManager.js';
import { KeeperNPC } from '../entities/KeeperNPC.js';
import { DrownedEcho } from '../entities/DrownedEcho.js';

export const ALL_AREAS = {
  ...CHAPTER_1_AREAS,
  ...CHAPTER_2_AREAS,
  ...CHAPTER_3_AREAS,
  ...CHAPTER_4_AREAS
};

export function getAreaDef(areaId, chapterNum = 1) {
  if (areaId && ALL_AREAS[areaId]) return ALL_AREAS[areaId];
  const defaults = {
    1: 'shore_beach',
    2: 'village_square',
    3: 'storm_terrace',
    4: 'lighthouse_approach'
  };
  return ALL_AREAS[defaults[chapterNum] || 'shore_beach'];
}

export class LevelBuilder {
  constructor(scene) {
    this.scene = scene;
    this.spawnedNodes = [];
    this.groundGroup = null;
    this.platformGroup = null;
    this.bgImage = null;
    this.propsByFlag = [];
    this.echoes = [];
    this.keeper = null;
    this.weatherTimers = [];
  }

  clear() {
    for (const t of this.weatherTimers) t.remove?.(false);
    this.weatherTimers = [];

    for (const e of this.echoes) e.destroy();
    this.echoes = [];

    if (this.keeper) {
      this.keeper.destroy();
      this.keeper = null;
    }

    for (const node of this.spawnedNodes) {
      node?.destroy?.();
    }
    this.spawnedNodes = [];
    this.propsByFlag = [];
    this.bgImage = null;

    // Phaser can destroy physics groups before the scene's shutdown handler runs.
    // Only clear groups that still own a child set, and let spawnedNodes handle
    // the actual GameObject destruction so nothing is destroyed twice.
    if (this.groundGroup?.children) this.groundGroup.clear(false, false);
    if (this.platformGroup?.children) this.platformGroup.clear(false, false);
    this.groundGroup = null;
    this.platformGroup = null;
  }

  build(areaDef) {
    this.clear();
    const { worldWidth, floorY } = areaDef;
    this.scene.physics.world.setBounds(0, 0, worldWidth, GAME_CONFIG.HEIGHT);
    this.scene.cameras.main.setBounds(0, 0, worldWidth, GAME_CONFIG.HEIGHT);

    this.groundGroup = this.scene.physics.add.staticGroup();
    this.platformGroup = this.scene.physics.add.staticGroup();

    // Background / Parallax. Layers are widened to cover the viewport at the
    // camera's maximum scroll while keeping their authored scroll factors.
    const maxScroll = Math.max(0, worldWidth - GAME_CONFIG.WIDTH);
    const coveredWidth = (authoredWidth, scroll) => Math.max(
      authoredWidth,
      GAME_CONFIG.WIDTH + maxScroll * (scroll ?? 1)
    );
    if (areaDef.parallax) {
      for (const layer of areaDef.parallax) {
        const displayWidth = coveredWidth(layer.w, layer.scroll);
        const img = this.scene.add.image(displayWidth / 2, 360, layer.key)
          .setDisplaySize(displayWidth, 720)
          .setScrollFactor(layer.scroll)
          .setDepth(layer.depth);
        this.spawnedNodes.push(img);
      }
    } else if (areaDef.background) {
      const useAlt = areaDef.altBackground && gameState.getFlag(areaDef.altBackgroundFlag);
      const key = useAlt ? areaDef.altBackground : areaDef.background;
      this.bgImage = this.scene.add.image(worldWidth / 2, 360, key)
        .setDisplaySize(worldWidth, 720)
        .setDepth(2);
      this.spawnedNodes.push(this.bgImage);
    }

    if (areaDef.foreground) {
      const displayWidth = coveredWidth(areaDef.foreground.w, areaDef.foreground.scroll);
      const fg = this.scene.add.image(displayWidth / 2, 360, areaDef.foreground.key)
        .setDisplaySize(displayWidth, 720)
        .setScrollFactor(areaDef.foreground.scroll)
        .setDepth(areaDef.foreground.depth);
      this.spawnedNodes.push(fg);
    }

    // Solid walkable floor (split around unbuilt hazards if any)
    const activeHazards = (areaDef.hazards || []).filter((h) => !gameState.getFlag(h.requiresNotFlag));
    if (activeHazards.length === 0) {
      this.addFloorSegment(0, worldWidth, floorY);
    } else {
      let cursor = 0;
      const sorted = [...activeHazards].sort((a, b) => a.x - b.x);
      for (const hz of sorted) {
        const leftEdge = hz.x - hz.w / 2;
        const rightEdge = hz.x + hz.w / 2;
        if (leftEdge > cursor) {
          this.addFloorSegment(cursor, leftEdge, floorY);
        }
        cursor = rightEdge;
      }
      if (cursor < worldWidth) {
        this.addFloorSegment(cursor, worldWidth, floorY);
      }
    }

    // Elevated platforms
    for (const p of areaDef.platforms || []) {
      const plat = this.scene.add.rectangle(p.x, p.y, p.w, p.h, 0x000000, 0);
      this.scene.physics.add.existing(plat, true);
      plat.body.checkCollision.down = false;
      plat.body.checkCollision.left = false;
      plat.body.checkCollision.right = false;
      this.platformGroup.add(plat);
      this.spawnedNodes.push(plat);
    }

    // Decorative & state-reactive props
    for (const pr of areaDef.props || []) {
      const isActive = pr.flag && gameState.getFlag(pr.flag);
      const tex = isActive && pr.activeKey ? pr.activeKey : pr.key;
      const sprite = this.scene.add.image(pr.x, pr.y, tex)
        .setOrigin(0.5, 1)
        .setScale(pr.scale || 1)
        .setDepth(pr.depth || 12);
      this.spawnedNodes.push(sprite);
      if (pr.flag && pr.activeKey) {
        this.propsByFlag.push({ sprite, flag: pr.flag, activeKey: pr.activeKey });
      }
    }

    // NPC (Keeper) — level data historically used either `npc` or `npcs: [...]`.
    const npcDef = areaDef.npc || (areaDef.npcs || []).find((n) => n.type === 'keeper');
    if (npcDef) {
      const met = Boolean(gameState.getFlag('ch2_met_keeper'));
      const pose = npcDef.pose || (met ? 'keeper_point' : 'keeper_cane');
      this.keeper = new KeeperNPC(this.scene, npcDef.x, npcDef.y, pose);
      if (met) this.keeper.setIndicatorVisible(false);
    }

    // Drowned Echoes
    for (const ec of areaDef.echoes || []) {
      if (!gameState.getFlag(`pacified_${ec.id}`)) {
        const echo = new DrownedEcho(this.scene, ec.x, ec.y, ec.minX, ec.maxX, ec.id);
        this.echoes.push(echo);
      }
    }

    this.spawnWeather(areaDef.weather, worldWidth);
  }

  addFloorSegment(xStart, xEnd, floorY) {
    const w = xEnd - xStart;
    const h = GAME_CONFIG.HEIGHT - floorY;
    const rect = this.scene.add.rectangle(xStart + w / 2, floorY + h / 2, w, h, 0x000000, 0);
    this.scene.physics.add.existing(rect, true);
    this.groundGroup.add(rect);
    this.spawnedNodes.push(rect);
  }

  refreshAreaState(areaDef) {
    // Swap state-reactive background and props cleanly when puzzle is solved
    if (areaDef.altBackground && areaDef.altBackgroundFlag && gameState.getFlag(areaDef.altBackgroundFlag)) {
      if (this.bgImage && this.bgImage.texture.key !== areaDef.altBackground) {
        this.bgImage.setTexture(areaDef.altBackground);
        // Restore floor across any resolved hazard
        this.groundGroup.clear(true, true);
        this.addFloorSegment(0, areaDef.worldWidth, areaDef.floorY);
      }
    }
    for (const item of this.propsByFlag) {
      if (gameState.getFlag(item.flag) && item.sprite.texture.key !== item.activeKey) {
        item.sprite.setTexture(item.activeKey);
      }
    }
    // Also check if pier gap hazard was resolved
    if (areaDef.hazards?.some((h) => gameState.getFlag(h.requiresNotFlag))) {
      this.groundGroup.clear(true, true);
      this.addFloorSegment(0, areaDef.worldWidth, areaDef.floorY);
    }
  }

  spawnWeather(weather, worldWidth) {
    if (!weather || shouldReduceEffects(gameState.settings)) return;
    const spawnFx = (key, count, speedY, alpha) => {
      for (let i = 0; i < count; i++) {
        const x = Math.random() * worldWidth;
        const y = Math.random() * 680;
        const p = this.scene.add.image(x, y, key)
          .setScale(key.includes('rain') ? 1.4 : 0.45 + Math.random() * 0.45)
          .setAlpha(alpha)
          .setDepth(45);
        this.spawnedNodes.push(p);
        const tw = this.scene.tweens.add({
          targets: p,
          y: y + speedY,
          x: x + (key.includes('rain') ? -45 : (Math.random() - 0.5) * 60),
          alpha: { from: alpha, to: alpha * 0.2 },
          duration: 2400 + Math.random() * 1800,
          repeat: -1,
          yoyo: !key.includes('rain')
        });
        this.weatherTimers.push(tw);
      }
    };

    if (weather === 'storm') {
      spawnFx('fx_rain_heavy', 10, 140, 0.35);
      spawnFx('fx_mist', 5, -18, 0.24);
    } else if (weather === 'mist') {
      spawnFx('fx_mist', 6, -12, 0.2);
    } else if (weather === 'sparkles') {
      spawnFx('fx_cyan_sparkle', 6, -24, 0.35);
      spawnFx('fx_gold_dust', 5, -18, 0.35);
    } else if (weather === 'petals') {
      spawnFx('fx_petals', 7, 32, 0.45);
    } else if (weather === 'dust') {
      spawnFx('fx_gold_dust', 6, -15, 0.25);
    }
  }
}
