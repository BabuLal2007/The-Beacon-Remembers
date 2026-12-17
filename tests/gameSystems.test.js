import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { ASSETS } from '../src/config/assetsManifest.js';
import { CHAPTERS } from '../src/config/chaptersConfig.js';
import { GAME_CONFIG } from '../src/config/gameConfig.js';
import { ALL_AREAS, getAreaDef } from '../src/levels/LevelBuilder.js';
import { DIALOGUES } from '../src/data/dialogues.js';
import { MEMORIES, ITEMS } from '../src/data/memories.js';
import { PUZZLES } from '../src/data/puzzles.js';
import { VOICE_SCRIPTS } from '../src/data/voiceScripts.js';
import { createInitialGameState, gameState } from '../src/systems/GameStateManager.js';
import { InputManager } from '../src/systems/InputManager.js';
import { InteractionSystem } from '../src/systems/InteractionSystem.js';
import { CHAPTER_2_AREAS } from '../src/levels/Chapter2Village.js';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

test('Every texture key referenced by level data or weather is loaded by the manifest', () => {
  const manifestKeys = new Set(Object.keys(ASSETS.images));
  for (const s of ASSETS.spritesheets) manifestKeys.add(s.key);
  const refs = [];
  for (const area of Object.values(ALL_AREAS)) {
    if (area.background) refs.push([area.id, 'background', area.background]);
    if (area.altBackground) refs.push([area.id, 'altBackground', area.altBackground]);
    if (area.foreground?.key) refs.push([area.id, 'foreground', area.foreground.key]);
    for (const layer of area.parallax || []) refs.push([area.id, 'parallax', layer.key]);
    for (const prop of area.props || []) {
      refs.push([area.id, 'prop', prop.key]);
      if (prop.activeKey) refs.push([area.id, 'prop.activeKey', prop.activeKey]);
    }
    for (const inter of area.interactables || []) {
      if (inter.sprite) refs.push([area.id, inter.id, inter.sprite]);
    }
  }
  for (const k of ['fx_rain_heavy', 'fx_mist', 'fx_cyan_sparkle', 'fx_gold_dust', 'fx_petals']) refs.push(['weather', 'level', k]);
  for (const [owner, slot, key] of refs) {
    assert.ok(manifestKeys.has(key), `${owner}/${slot} references unloaded texture "${key}"`);
  }
});

test('Every interaction type used by level data has a GameplayScene handler branch', () => {
  const sceneSource = fs.readFileSync(path.resolve('src/scenes/GameplayScene.js'), 'utf8');
  const types = new Set();
  for (const area of Object.values(ALL_AREAS)) {
    for (const inter of area.interactables || []) types.add(inter.type);
  }
  for (const npcList of Object.values(ALL_AREAS).map((a) => a.npcs || [])) {
    if (npcList.length) types.add('npc');
  }
  for (const type of types) {
    assert.ok(sceneSource.includes(`def.type === '${type}'`), `GameplayScene.handleInteract has no branch for "${type}"`);
  }
  assert.ok(sceneSource.includes('travelThroughPortal'), 'Portal travel helper missing');
  assert.ok(sceneSource.includes('completeChapter(prevChapter)'), 'Portal chapter progression missing');
});

test('keeper_study registers a talkable NPC target from the npcs array', () => {
  const noop = () => {};
  const fakeScene = {
    textures: { exists: () => true },
    add: {
      image: (x, y) => ({ x, y, setOrigin: () => fakeNode, setScale: () => fakeNode, setDepth: () => fakeNode, setVisible: () => fakeNode, setAlpha: () => fakeNode, destroy: noop }),
      circle: () => fakeNode
    },
    tweens: { add: () => ({}) }
  };
  const fakeNode = {
    setOrigin: () => fakeNode, setScale: () => fakeNode, setDepth: () => fakeNode,
    setVisible: () => fakeNode, setAlpha: () => fakeNode, destroy: noop
  };
  const system = new InteractionSystem(fakeScene);
  system.populate(CHAPTER_2_AREAS.keeper_study);
  const npc = system.items.find((i) => i.def.type === 'npc');
  assert.ok(npc, 'keeper NPC interaction target was not created');
  assert.equal(npc.def.dialogueId, 'ch2_keeper_intro');
  const { nearest } = system.findNearest(520, 600, false);
  assert.equal(nearest?.def.type, 'npc', 'Keeper is not interactable when standing beside him');
  system.clear();
});

test('InputManager drops clicks pressed around modal blocking and ignores input while blocked', () => {
  const input = new InputManager();
  const key = (code) => ({ code, repeat: false, preventDefault() {} });
  input.onKeyDown(key('KeyE'));
  assert.equal(input.consumeInteract(), true);

  input.onKeyDown(key('KeyE'));
  input.setBlocked(true);
  input.onKeyDown(key('KeyE'));
  input.onKeyDown(key('Escape'));
  assert.equal(input.consumeInteract(), false);
  assert.equal(input.consumePause(), false);

  // The same E/Escape press must not leak through when the modal closes.
  input.onKeyDown(key('KeyE'));
  input.onKeyDown(key('Escape'));
  input.setBlocked(false);
  assert.equal(input.consumeInteract(), false);
  assert.equal(input.consumePause(), false);
  assert.equal(input.isRight(), false);
});

test('All manifest spritesheets and images exist in public/', () => {
  for (const s of ASSETS.spritesheets) {
    const full = path.join(PUBLIC_DIR, s.path);
    assert.ok(fs.existsSync(full), `Missing spritesheet: ${s.path}`);
  }
  for (const [key, rel] of Object.entries(ASSETS.images)) {
    const full = path.join(PUBLIC_DIR, rel);
    assert.ok(fs.existsSync(full), `Missing image ${key}: ${rel}`);
  }
});

test('Four chapters and 12 unique memories are properly defined', () => {
  assert.equal(CHAPTERS.length, 4);
  assert.equal(Object.keys(MEMORIES).length, 12);
  for (const ch of CHAPTERS) {
    assert.ok(ALL_AREAS[ch.startArea], `Invalid startArea ${ch.startArea}`);
    assert.ok(fs.existsSync(path.join(PUBLIC_DIR, ch.thumb)), `Missing thumb ${ch.thumb}`);
  }
});

test('All area portals, dialogues, memories, items, and puzzles reference valid definitions', () => {
  for (const area of Object.values(ALL_AREAS)) {
    assert.ok(area.worldWidth >= GAME_CONFIG.WIDTH);
    for (const inter of area.interactables || []) {
      if (inter.targetArea) {
        assert.ok(ALL_AREAS[inter.targetArea], `Broken portal targetArea: ${inter.targetArea}`);
      }
      if (inter.dialogueId) {
        assert.ok(DIALOGUES[inter.dialogueId], `Missing dialogueId: ${inter.dialogueId}`);
      }
      if (inter.memoryId) {
        assert.ok(MEMORIES[inter.memoryId], `Missing memoryId: ${inter.memoryId}`);
      }
      if (inter.itemId) {
        assert.ok(ITEMS[inter.itemId], `Missing itemId: ${inter.itemId}`);
      }
      if (inter.puzzleId) {
        assert.ok(PUZZLES[inter.puzzleId], `Missing puzzleId: ${inter.puzzleId}`);
      }
    }
  }
});

test('All dialogue portrait keys map to valid ASSETS.images', () => {
  for (const [id, lines] of Object.entries(DIALOGUES)) {
    for (const line of lines) {
      assert.ok(ASSETS.images[line.portrait], `Dialogue ${id} references unknown portrait ${line.portrait}`);
    }
  }
});

test('GameStateManager progression, memories, puzzles, and chapter unlocks work', () => {
  const s = createInitialGameState(1);
  assert.equal(s.currentChapter, 1);
  assert.equal(s.hasLantern, false);

  gameState.startNewGame();
  assert.equal(gameState.state.hasLantern, false);
  gameState.grantLantern();
  assert.equal(gameState.state.hasLantern, true);
  assert.ok(gameState.hasItem('memory_lantern'));

  assert.equal(gameState.collectMemory('mem_shore_arrival'), true);
  assert.equal(gameState.collectMemory('mem_shore_arrival'), false);
  assert.equal(gameState.state.collectedMemories.length, 1);

  gameState.solvePuzzle('puz_ch1_vault_rune');
  assert.equal(gameState.isPuzzleSolved('puz_ch1_vault_rune'), true);

  gameState.completeChapter(1);
  assert.ok(gameState.state.unlockedChapters.includes(2));
  assert.equal(gameState.state.currentChapter, 2);
});

test('getAreaDef resolves default areas for all 4 chapters', () => {
  for (let c = 1; c <= 4; c++) {
    const area = getAreaDef(null, c);
    assert.equal(area.chapter, c);
  }
  assert.ok(VOICE_SCRIPTS.length >= 4);
});
