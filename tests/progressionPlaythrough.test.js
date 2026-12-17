import test from 'node:test';
import assert from 'node:assert/strict';

import { ALL_AREAS, getAreaDef } from '../src/levels/LevelBuilder.js';
import { CHAPTERS } from '../src/config/chaptersConfig.js';
import { DIALOGUES } from '../src/data/dialogues.js';
import { ITEMS, MEMORIES } from '../src/data/memories.js';
import { PUZZLES } from '../src/data/puzzles.js';
import { GAME_CONFIG } from '../src/config/gameConfig.js';

/**
 * The intended forward route through each chapter. Unlike a generic graph walk,
 * this cannot accidentally satisfy a gate by following a "return" portal.
 */
const ROUTES = {
  1: ['shore_beach', 'memory_chamber', 'broken_pier'],
  2: ['village_square', 'cottage_ext', 'keeper_study', 'cottage_ext', 'village_square', 'courtyard'],
  3: ['storm_terrace', 'broken_bridge', 'cliff_ruins'],
  4: ['lighthouse_approach', 'lighthouse_door', 'entry_hall', 'upper_stairs', 'lens_room']
};

const NPC_FLAGS = {
  keeper: 'ch2_met_keeper'
};

const STRUCTURAL_TYPES = new Set([
  'reconstruct',
  'memory_scan_puzzle',
  'sequence_puzzle',
  'beacon_assembly'
]);

function assertRequirements(interaction, ctx, areaId) {
  if (interaction.requiresLantern) {
    assert.equal(ctx.hasLantern, true, `${areaId}/${interaction.id}: lantern required`);
  }
  if (interaction.requiresMemory) {
    assert.ok(ctx.memories.has(interaction.requiresMemory), `${areaId}/${interaction.id}: missing ${interaction.requiresMemory}`);
  }
  for (const itemId of interaction.requiredItems || []) {
    assert.ok(ctx.items.has(itemId), `${areaId}/${interaction.id}: missing ${itemId}`);
  }
  if (interaction.requiresFlag) {
    assert.ok(ctx.flags.has(interaction.requiresFlag), `${areaId}/${interaction.id}: missing flag ${interaction.requiresFlag}`);
  }
  for (const flag of interaction.requiresFlags || []) {
    assert.ok(ctx.flags.has(flag), `${areaId}/${interaction.id}: missing flag ${flag}`);
  }
  if (interaction.requiresAllMemories) {
    assert.equal(ctx.memories.size, Object.keys(MEMORIES).length, `${areaId}/${interaction.id}: not all memories collected`);
  }
}

function satisfyArea(area, ctx) {
  for (const npc of area.npcs || []) {
    if (NPC_FLAGS[npc.type]) ctx.flags.add(NPC_FLAGS[npc.type]);
  }
  for (const interaction of area.interactables || []) {
    switch (interaction.type) {
      case 'lantern_pickup':
        ctx.hasLantern = true;
        ctx.items.add('memory_lantern');
        break;
      case 'memory_fragment':
        assertRequirements(interaction, ctx, area.id);
        if (interaction.memoryId) ctx.memories.add(interaction.memoryId);
        break;
      case 'puzzle_item':
        assertRequirements(interaction, ctx, area.id);
        if (interaction.itemId) ctx.items.add(interaction.itemId);
        break;
      case 'npc':
        if (interaction.type && NPC_FLAGS[interaction.type]) {
          // handled by NPC interaction in game; for progression we mark as met when area has keeper npc
        }
        break;
      default:
        break;
    }
  }

  for (const interaction of area.interactables || []) {
    if (!STRUCTURAL_TYPES.has(interaction.type)) continue;
    assertRequirements(interaction, ctx, area.id);
    if (interaction.puzzleId) {
      assert.ok(PUZZLES[interaction.puzzleId], `${area.id}/${interaction.id}: missing puzzle definition`);
      ctx.puzzles.add(interaction.puzzleId);
    }
    if (interaction.reconstructFlag) ctx.flags.add(interaction.reconstructFlag);
    if (interaction.rewardMemory) ctx.memories.add(interaction.rewardMemory);
    if (interaction.rewardItem) ctx.items.add(interaction.rewardItem);
  }
}

/** Deterministic progression audit mirroring a player satisfying every gate in order. */
test('Every chapter has a reachable objective chain from start to exit', () => {
  const ctx = {
    memories: new Set(),
    items: new Set(),
    puzzles: new Set(),
    flags: new Set(['seen_opening']),
    hasLantern: false
  };

  for (const chapter of CHAPTERS) {
    const route = ROUTES[chapter.id];
    assert.ok(route?.length, `Missing QA route for chapter ${chapter.id}`);

    const start = getAreaDef(null, chapter.id);
    assert.equal(start.id, route[0], `Chapter ${chapter.id} starts in an unexpected area`);

    for (let index = 0; index < route.length; index++) {
      const areaId = route[index];
      const area = ALL_AREAS[areaId];
      assert.ok(area, `Unknown area ${areaId}`);
      assert.equal(area.chapter, chapter.id, `${areaId} is not in chapter ${chapter.id}`);
      satisfyArea(area, ctx);

      const nextAreaId = route[index + 1];
      if (!nextAreaId) continue;

      const portal = (area.interactables || []).find((i) => i.type === 'portal' && i.targetArea === nextAreaId);
      assert.ok(portal, `${areaId}: no portal to ${nextAreaId}`);
      assertRequirements(portal, ctx, areaId);
    }

    const finalArea = ALL_AREAS[route.at(-1)];
    if (chapter.id < 4) {
      const nextStart = getAreaDef(null, chapter.id + 1).id;
      const exitPortal = (finalArea.interactables || []).find((i) => i.type === 'portal' && i.targetArea === nextStart);
      assert.ok(exitPortal, `Chapter ${chapter.id} has no portal to chapter ${chapter.id + 1} start (${nextStart})`);
      assertRequirements(exitPortal, ctx, finalArea.id);
    } else {
      const beacon = (finalArea.interactables || []).find((i) => i.type === 'beacon_assembly');
      assert.ok(beacon, 'Final chapter has no beacon interaction');
      assertRequirements(beacon, ctx, finalArea.id);
    }
  }

  for (const flag of ['ch1_shrine_active', 'ch1_pier_rebuilt', 'ch2_village_restored', 'ch2_met_keeper', 'ch2_fountain_restored', 'ch3_terrace_cleared', 'ch3_bridge_rebuilt', 'ch3_beacon_stone_active', 'ch4_door_unlocked']) {
    assert.ok(ctx.flags.has(flag), `Progression never set ${flag}`);
  }
  for (const itemId of ['part_gear_large', 'part_crank', 'part_fresnel']) {
    assert.ok(ctx.items.has(itemId), `Progression never granted ${itemId}`);
  }
  assert.equal(ctx.memories.size, 12, 'A complete playthrough must collect all 12 memories');
  assert.equal(ctx.puzzles.size >= 9, true, 'A complete playthrough must solve every puzzle');
});

test('Every memory is awarded by exactly one interaction across the game', () => {
  const sources = new Map();
  for (const area of Object.values(ALL_AREAS)) {
    for (const inter of area.interactables || []) {
      const memoryIds = [];
      if (inter.type === 'memory_fragment' && inter.memoryId) memoryIds.push(inter.memoryId);
      if (inter.rewardMemory) memoryIds.push(inter.rewardMemory);
      for (const memoryId of memoryIds) {
        assert.ok(MEMORIES[memoryId], `${area.id}/${inter.id}: unknown memory ${memoryId}`);
        sources.set(memoryId, [...(sources.get(memoryId) || []), `${area.id}/${inter.id}`]);
      }
    }
  }
  for (const memoryId of Object.keys(MEMORIES)) {
    const list = sources.get(memoryId) || [];
    assert.equal(list.length, 1, `${memoryId} should be awarded exactly once, found: ${list.join(', ') || 'nowhere'}`);
  }
});

test('All chapter interactions satisfy cross-reference integrity', () => {
  for (const area of Object.values(ALL_AREAS)) {
    assert.ok(area.worldWidth >= GAME_CONFIG.WIDTH);
    assert.ok(area.floorY > 0 && area.floorY < GAME_CONFIG.HEIGHT);
    assert.ok(area.defaultSpawn.x >= 0 && area.defaultSpawn.x <= area.worldWidth);
    assert.ok(area.defaultSpawn.y > 0 && area.defaultSpawn.y < GAME_CONFIG.HEIGHT);

    for (const inter of area.interactables || []) {
      if (inter.dialogueId) assert.ok(DIALOGUES[inter.dialogueId], `${inter.id}: dialogue`);
      if (inter.memoryId) assert.ok(MEMORIES[inter.memoryId], `${inter.id}: memory`);
      if (inter.itemId) assert.ok(ITEMS[inter.itemId], `${inter.id}: item`);
      if (inter.puzzleId) assert.ok(PUZZLES[inter.puzzleId], `${inter.id}: puzzle`);
      if (inter.targetArea) assert.ok(ALL_AREAS[inter.targetArea], `${inter.id}: targetArea`);
    }
  }
});
