import { GAME_CONFIG } from '../config/gameConfig.js';
import { shouldReduceEffects } from '../config/accessibilityConfig.js';
import { gameState } from './GameStateManager.js';

export class InteractionSystem {
  constructor(scene) {
    this.scene = scene;
    this.items = [];
    this.activeTarget = null;
  }

  clear() {
    for (const item of this.items) {
      item.sprite?.destroy();
      item.badge?.destroy();
    }
    this.items = [];
    this.activeTarget = null;
  }

  populate(areaDef) {
    this.clear();

    // Synthesize talk targets for friendly NPCs so every `npcs` entry is reachable.
    const definitions = [...(areaDef.interactables || [])];
    for (const npc of areaDef.npcs || []) {
      if (npc.type !== 'keeper') continue;
      definitions.push({
        id: `npc_${npc.type}`,
        type: 'npc',
        x: npc.x,
        y: npc.y - 2,
        dialogueId: npc.dialogueId || 'ch2_keeper_intro',
        label: 'Speak with The Keeper'
      });
    }

    for (const def of definitions) {
      if (def.hideFlag && gameState.state[def.hideFlag]) continue;
      if (def.memoryId && gameState.hasMemory(def.memoryId)) continue;
      if (def.itemId && gameState.hasItem(def.itemId)) continue;
      if (def.puzzleId && gameState.isPuzzleSolved(def.puzzleId)) continue;

      let sprite = null;
      if (def.sprite && this.scene.textures.exists(def.sprite)) {
        sprite = this.scene.add.image(def.x, def.y, def.sprite)
          .setOrigin(0.5, 1)
          .setScale(def.sprite.startsWith('obj_') ? 0.42 : 0.62)
          .setDepth(49);
        if (def.hiddenUntilLantern) {
          sprite.setVisible(false);
        }
        if (!shouldReduceEffects(gameState.settings)) {
          this.scene.tweens.add({
            targets: sprite,
            y: def.y - 6,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
          });
        }
      }

      // Subtle waypoint diamond above interactive point
      const badge = this.scene.add.circle(def.x, def.y - 68, 5, ['portal', 'chapter_exit', 'npc'].includes(def.type) ? 0xd4af63 : 0x6ee7f3, 0.7)
        .setDepth(52);
      if (def.hiddenUntilLantern) badge.setVisible(false);

      this.items.push({
        id: def.id,
        def,
        sprite,
        badge,
        revealed: !def.hiddenUntilLantern,
        collected: false
      });
    }
  }

  markItemRemoved(id) {
    const found = this.items.find((i) => i.id === id);
    if (!found) return;
    found.collected = true;
    found.sprite?.destroy();
    found.badge?.destroy();
    found.sprite = null;
    found.badge = null;
  }

  findNearest(playerX, playerY, lanternActive) {
    let best = null;
    let bestDist = Infinity;

    for (const item of this.items) {
      if (item.collected) continue;
      if (item.def.hiddenUntilLantern && !item.revealed) continue;
      const dist = Math.hypot(playerX - item.def.x, (playerY - 40) - item.def.y);
      if (dist <= GAME_CONFIG.INTERACT_RANGE && dist < bestDist) {
        best = item;
        bestDist = dist;
      }
      if (item.badge) {
        item.badge.setVisible(!item.def.hiddenUntilLantern || item.revealed);
      }
    }

    // Also expose nearest unsolved non-portal clue for Memory Moth guidance
    let mothClue = null;
    let clueDist = Infinity;
    for (const item of this.items) {
      if (item.collected) continue;
      if (item.def.type === 'portal' && !item.def.requiresFlag) continue;
      if (item.def.hiddenUntilLantern && !lanternActive) continue;
      const d = Math.hypot(playerX - item.def.x, (playerY - 40) - item.def.y);
      if (d < clueDist) {
        clueDist = d;
        mothClue = item.def;
      }
    }

    this.activeTarget = best;
    return { nearest: best, mothClue };
  }
}
