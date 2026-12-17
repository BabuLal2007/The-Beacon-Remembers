import Phaser from 'phaser';
import { CHAPTERS } from '../config/chaptersConfig.js';
import { gameState } from '../systems/GameStateManager.js';
import { inputManager } from '../systems/InputManager.js';
import { audioManager } from '../systems/AudioManager.js';
import { TransitionManager } from '../systems/TransitionManager.js';
import { LanternSystem } from '../systems/LanternSystem.js';
import { InteractionSystem } from '../systems/InteractionSystem.js';
import { PuzzleSystem } from '../systems/PuzzleSystem.js';
import { DialogueSystem } from '../systems/DialogueSystem.js';
import { CinematicSystem } from '../systems/CinematicSystem.js';
import { ALL_AREAS, LevelBuilder, getAreaDef } from '../levels/LevelBuilder.js';
import { PUZZLES } from '../data/puzzles.js';
import { MEMORIES } from '../data/memories.js';
import { Player } from '../entities/Player.js';
import { MemoryMoth } from '../entities/MemoryMoth.js';
import { HUD } from '../ui/HUD.js';
import { InventoryModal } from '../ui/InventoryModal.js';

export class GameplayScene extends Phaser.Scene {
  constructor() {
    super('GameplayScene');
    this.player = null;
    this.moth = null;
    this.levelBuilder = null;
    this.lanternSystem = null;
    this.interactionSystem = null;
    this.dialogueSystem = null;
    this.hud = null;
    this.currentArea = null;
    this.groundCollider = null;
    this.platformCollider = null;
    this.unsubState = null;
    this.invKeyHandler = null;
    this.echoWarned = false;
    this.transitioning = false;
  }

  init(data) {
    this.launchData = data || {};
  }

  create() {
    const ch = gameState.state.currentChapter || 1;

    this.levelBuilder = new LevelBuilder(this);
    this.lanternSystem = new LanternSystem(this);
    this.interactionSystem = new InteractionSystem(this);
    this.dialogueSystem = new DialogueSystem();

    const startArea = getAreaDef(gameState.state.currentArea, ch);
    const spawn = gameState.state.spawnPoint || startArea.defaultSpawn;

    this.player = new Player(this, spawn.x, spawn.y);
    this.moth = new MemoryMoth(this, spawn.x - 45, spawn.y - 115);

    this.hud = new HUD({
      onPause: () => this.openPause(),
      onLantern: () => this.toggleLantern(),
      onInteract: () => this.handleInteract(),
      onInventory: () => this.openInventory()
    });

    this.unsubState = gameState.subscribe(() => {
      this.hud?.refresh(this.currentArea?.name || '');
    });

    this.invKeyHandler = (e) => {
      if (this.dialogueSystem?.active || inputManager.blocked) return;
      if (e.code === 'KeyI' || e.code === 'KeyJ') {
        e.preventDefault();
        this.openInventory();
      }
    };
    window.addEventListener('keydown', this.invKeyHandler);

    this.loadArea(startArea.id, spawn);

    if (ch === 1 && !gameState.getFlag('seen_opening')) {
      gameState.setFlag('seen_opening', true);
      CinematicSystem.play(
        [
          {
            image: 'assets/cinematics/opening_arrival.png',
            caption: 'Chapter I — The Silent Shore. Guided by a wax-sealed letter and a dying beacon, your skiff reaches Havenmere Island.'
          }
        ],
        () => {
          this.hud?.showToast('Explore the shore and follow the sea-cave light.');
        }
      );
    }

    this.events.on('pause', () => {
      this.hud?.setVisible(false);
    });
    this.events.on('resume', () => {
      this.hud?.setVisible(true);
      this.hud?.refresh(this.currentArea?.name || '');
    });
    this.events.once('shutdown', () => this.cleanup());
    this.events.once('destroy', () => this.cleanup());
  }

  loadArea(areaId, spawnOverride = null) {
    const ch = gameState.state.currentChapter || 1;
    const areaDef = getAreaDef(areaId, ch);
    this.currentArea = areaDef;
    audioManager.startAmbience(ch, areaDef.id);

    const spawn = spawnOverride || areaDef.defaultSpawn;
    gameState.setArea(areaDef.id, spawn);

    this.levelBuilder.build(areaDef);
    this.interactionSystem.populate(areaDef);

    if (this.groundCollider) this.groundCollider.destroy();
    if (this.platformCollider) this.platformCollider.destroy();
    this.groundCollider = this.physics.add.collider(this.player.sprite, this.levelBuilder.groundGroup);
    this.platformCollider = this.physics.add.collider(this.player.sprite, this.levelBuilder.platformGroup);

    this.player.setPosition(spawn.x, spawn.y);
    this.cameras.main.startFollow(this.player.sprite, true, 0.1, 0.1);

    const showMoth = ch > 1 || gameState.hasMemory('mem_shore_arrival') || areaDef.id !== 'shore_beach';
    this.moth.setVisible(showMoth);
    this.moth.sprite.setPosition(spawn.x - 45, spawn.y - 120);

    this.updateObjectiveForArea(areaDef);
    this.hud?.refresh(areaDef.name);

    if (areaDef.id === 'storm_terrace' && !this.echoWarned && !gameState.getFlag('ch3_terrace_cleared')) {
      this.echoWarned = true;
      this.dialogueSystem.start('ch3_echo_warn');
    }
  }

  footstepSurfaceFor(areaId) {
    if (areaId === 'shore_beach') return 'sand';
    if (['broken_pier', 'cottage_ext', 'keeper_study'].includes(areaId)) return 'wood';
    return 'stone';
  }

  updateObjectiveForArea(areaDef) {
    const s = gameState.state;
    if (areaDef.chapter === 1) {
      if (!s.hasLantern) gameState.setObjective('Search the shore and enter the glowing sea-cave vault.');
      else if (!gameState.getFlag('ch1_shrine_active')) gameState.setObjective('Raise the Memory Lantern [F] and attune the vault rune seal.');
      else if (!gameState.getFlag('ch1_pier_rebuilt')) gameState.setObjective('Scan the broken pier with [F] and reconstruct the missing span.');
      else gameState.setObjective('Cross the restored pier to reach The Forgotten Village.');
    } else if (areaDef.chapter === 2) {
      if (!gameState.hasMemory('mem_village_well')) gameState.setObjective('Search the village well with the Memory Lantern [F].');
      else if (!gameState.getFlag('ch2_village_restored')) gameState.setObjective('Kindle the village shrine beside the well.');
      else if (!gameState.hasMemory('mem_keeper_logbook')) gameState.setObjective('Visit the coastal cottage east of the square and recover the hearth memory.');
      else if (!gameState.getFlag('ch2_met_keeper')) gameState.setObjective('Enter the Keeper’s Study and speak with The Keeper.');
      else if (!gameState.getFlag('ch2_study_solved')) gameState.setObjective('Use the Lantern to unlock the Keeper’s desk.');
      else if (!gameState.hasMemory('mem_courtyard_toys')) gameState.setObjective('Enter the courtyard and recover the fountain song memory.');
      else if (!gameState.getFlag('ch2_fountain_restored')) gameState.setObjective('Solve the Memory Fountain sequence in the courtyard.');
      else gameState.setObjective('Pass through the open garden gate to The Broken Passage.');
    } else if (areaDef.chapter === 3) {
      if (!gameState.getFlag('ch3_terrace_cleared')) gameState.setObjective('Use the Memory Lantern [F] to hold back the Drowned Echo and unbind the crystal.');
      else if (!gameState.getFlag('ch3_bridge_rebuilt')) gameState.setObjective('Capture the mason memory and rebuild the Broken Stone Bridge.');
      else if (!gameState.getFlag('ch3_cavern_cleared')) gameState.setObjective('Explore Cliff Ruins and unbind the cavern lens crystal to banish the echo.');
      else if (!gameState.getFlag('ch3_beacon_stone_active')) gameState.setObjective('Activate the Cliff Beacon Stone to open the rune tunnel.');
      else gameState.setObjective('Enter the rune tunnel to reach The Last Beacon.');
    } else if (areaDef.chapter === 4) {
      if (!gameState.getFlag('ch4_door_unlocked')) gameState.setObjective('Ascend the cliff trail and unlock the Lighthouse doorway.');
      else if (!gameState.hasItem('part_gear_large') || !gameState.hasItem('part_crank') || !gameState.hasItem('part_fresnel')) {
        gameState.setObjective('Recover the Brass Gear, Winch Crank, and Fresnel Shard inside the tower.');
      } else {
        gameState.setObjective('Rebuild the central mechanism in the Lens Room to rekindle the Beacon.');
      }
    }
  }

  toggleLantern() {
    if (!this.lanternSystem.canUse()) {
      this.hud?.showToast('You have not discovered the Memory Lantern yet.');
      return;
    }
    this.lanternSystem.toggle(this.player);
    this.hud?.refresh(this.currentArea?.name || '');
  }

  openInventory() {
    if (this.dialogueSystem.active || inputManager.blocked) return;
    audioManager.playUiClick();
    InventoryModal.open();
  }

  openPause() {
    if (this.scene.isPaused('GameplayScene') || this.scene.isActive('PauseScene')) return;
    audioManager.playUiClick();
    this.scene.pause('GameplayScene');
    this.scene.launch('PauseScene');
  }

  handleInteract() {
    if (this.transitioning || this.dialogueSystem.active || inputManager.blocked) return;
    const item = this.interactionSystem.activeTarget;
    if (!item) return;
    const def = item.def;
    const reject = (message) => {
      audioManager.playPuzzleFail();
      this.hud?.showToast(message || def.lockedMessage || 'It will not budge yet.');
    };

    if (def.requiresFlag && !gameState.getFlag(def.requiresFlag)) {
      reject(def.lockedMessage || 'It will not budge yet.');
      return;
    }
    if (def.requiresFlags && !def.requiresFlags.every((flag) => gameState.getFlag(flag))) {
      reject(def.lockedMessage || 'It is not ready yet.');
      return;
    }
    if (def.requiresMemory && !gameState.hasMemory(def.requiresMemory)) {
      reject(def.lockedMessage || 'A memory fragment is still missing nearby.');
      return;
    }
    if (def.requiresAllMemories && !Object.keys(MEMORIES).every((id) => gameState.hasMemory(id))) {
      reject(def.lockedMessage || 'Every memory must be restored first.');
      return;
    }
    if (def.requiredItems && !def.requiredItems.every((id) => gameState.hasItem(id))) {
      reject(def.lockedMessage || 'Required mechanical parts are missing.');
      return;
    }
    if (def.requiresLantern && !this.lanternSystem.isActive()) {
      reject('Raise your Memory Lantern [F] first to resonate with this.');
      return;
    }

    if (def.type === 'inspect') {
      this.player.triggerInteractAnim(false);
      audioManager.playUiClick();
      if (def.dialogueId) this.dialogueSystem.start(def.dialogueId);
    } else if (def.type === 'lantern_pickup') {
      this.player.triggerInteractAnim(false);
      gameState.grantLantern();
      this.interactionSystem.markItemRemoved(def.id);
      this.moth.setVisible(true);
      audioManager.playReconstruct();
      this.lanternSystem.playFlare(def.x, def.y - 30);

      CinematicSystem.play(
        [
          {
            image: 'assets/cinematics/lantern_discovery.png',
            caption: 'You lift the antique brass Memory Lantern. Golden warmth and sea-blue memories awaken within its glass.'
          }
        ],
        () => {
          this.dialogueSystem.start('ch1_lantern_found', () => {
            this.updateObjectiveForArea(this.currentArea);
            this.hud?.showToast('Press [F] or tap the Lantern icon to activate Memory Vision.');
          });
        }
      );
    } else if (def.type === 'memory_fragment') {
      this.player.triggerInteractAnim(true);
      audioManager.playMemoryCapture();
      this.lanternSystem.playFlare(def.x, def.y - 20);
      gameState.collectMemory(def.memoryId);
      this.interactionSystem.markItemRemoved(def.id);
      if (def.memoryId === 'mem_shore_arrival') {
        this.moth.setVisible(true);
      }
      this.dialogueSystem.start(def.dialogueId, () => {
        this.updateObjectiveForArea(this.currentArea);
      });
    } else if (def.type === 'pickup_item' || def.type === 'puzzle_item') {
      this.player.triggerInteractAnim(true);
      audioManager.playMemoryCapture();
      gameState.addItem(def.itemId);
      this.interactionSystem.markItemRemoved(def.id);
      this.levelBuilder.refreshAreaState(this.currentArea);
      this.dialogueSystem.start(def.dialogueId, () => {
        this.updateObjectiveForArea(this.currentArea);
      });
    } else if (def.type === 'npc') {
      const keeper = this.levelBuilder.keeper;
      keeper?.faceTarget(this.player.x);
      if (!gameState.getFlag('ch2_met_keeper')) {
        keeper?.setPose('keeper_key');
        this.dialogueSystem.start(def.dialogueId, () => {
          gameState.setFlag('ch2_met_keeper', true);
          keeper?.setPose('keeper_point');
          keeper?.setIndicatorVisible(false);
          this.updateObjectiveForArea(this.currentArea);
        });
      } else {
        this.dialogueSystem.start('ch2_keeper_repeat');
      }
    } else if (def.type === 'memory_scan_puzzle' || def.type === 'reconstruct') {
      this.player.triggerLanternAnim();
      audioManager.playReconstruct();
      this.lanternSystem.playFlare(def.x, def.y - 30);
      if (def.puzzleId) gameState.solvePuzzle(def.puzzleId);
      if (def.reconstructFlag) gameState.setFlag(def.reconstructFlag, true);
      if (def.rewardItem) gameState.addItem(def.rewardItem);
      if (def.rewardMemory) gameState.collectMemory(def.rewardMemory);
      if (def.pacifyEcho) {
        gameState.setFlag(`pacified_${def.pacifyEcho}`, true);
        const echo = this.levelBuilder.echoes.find((e) => e.id === def.pacifyEcho);
        echo?.pacify();
      }
      this.interactionSystem.markItemRemoved(def.id);
      this.levelBuilder.refreshAreaState(this.currentArea);
      this.dialogueSystem.start(def.dialogueId, () => {
        this.updateObjectiveForArea(this.currentArea);
      });
    } else if (def.type === 'sequence_puzzle') {
      PuzzleSystem.openSequencePuzzle(def.puzzleId, () => {
        if (def.reconstructFlag) gameState.setFlag(def.reconstructFlag, true);
        this.interactionSystem.markItemRemoved(def.id);
        this.levelBuilder.refreshAreaState(this.currentArea);
        this.lanternSystem.playFlare(def.x, def.y - 40);
        this.dialogueSystem.start(def.dialogueId, () => {
          this.updateObjectiveForArea(this.currentArea);
        });
      });
    } else if (def.type === 'beacon_assembly' || def.type === 'final_beacon') {
      const beginActivation = () => this.startBeaconActivation(def);
      const puzzle = def.puzzleId ? PUZZLES[def.puzzleId] : null;
      if (puzzle?.type === 'sequence' && !gameState.isPuzzleSolved(def.puzzleId)) {
        PuzzleSystem.openSequencePuzzle(def.puzzleId, beginActivation);
      } else {
        if (def.puzzleId) gameState.solvePuzzle(def.puzzleId);
        beginActivation();
      }
    } else if (def.type === 'portal') {
      this.travelThroughPortal(def);
    } else if (def.type === 'chapter_exit') {
      this.advanceToChapter(def.nextChapter);
    }
  }

  startBeaconActivation(def) {
    this.player.triggerLanternAnim();
    this.interactionSystem.markItemRemoved(def.id);
    this.lanternSystem.playGearReconstruct(640, 420);
    this.lanternSystem.playFlare(640, 340);
    gameState.setFlag('ch4_beacon_assembled', true);
    this.dialogueSystem.start(def.dialogueId || 'ch4_beacon_activated', () => {
      this.time.delayedCall(650, () => {
        CinematicSystem.play(
          [
            {
              image: 'assets/cinematics/keeper_memory.png',
              caption: 'Golden light floods the Lens Room. One final echo of the Keeper turns the brass winch beside you before fading into peaceful dawn.'
            }
          ],
          async () => {
            gameState.setFlag('game_completed', true);
            gameState.completeChapter(4);
            await TransitionManager.transitionScene(this.scene, 'EndingScene');
          }
        );
      });
    });
  }

  async travelThroughPortal(def) {
    if (this.transitioning) return;
    this.transitioning = true;
    inputManager.setBlocked(true);

    const targetArea = ALL_AREAS[def.targetArea];
    const prevChapter = gameState.state.currentChapter;
    const targetChapter = targetArea?.chapter || prevChapter;
    const changesChapter = targetChapter !== prevChapter;

    audioManager.playUiClick();
    try {
      await TransitionManager.fadeOut(280);

      if (changesChapter) {
        // Completing the chapter unlocks the next one and updates currentChapter.
        gameState.completeChapter(prevChapter);
        if (gameState.state.currentChapter !== targetChapter) {
          gameState.state.currentChapter = targetChapter;
          if (!gameState.state.unlockedChapters.includes(targetChapter)) {
            gameState.state.unlockedChapters.push(targetChapter);
            gameState.state.unlockedChapters.sort((a, b) => a - b);
          }
          gameState.save();
        }
      }

      this.loadArea(def.targetArea, def.targetSpawn);

      if (changesChapter) {
        const meta = CHAPTERS[targetChapter - 1];
        audioManager.playReconstruct();
        TransitionManager.showChapterTitleCard(meta.subtitle, meta.title);
        this.hud?.showToast(`${meta.subtitle}: ${meta.title}`, 3600);
      }

      await TransitionManager.fadeIn(280);
    } finally {
      if (this.dialogueSystem?.active) inputManager.clearAll();
      else inputManager.setBlocked(false);
      this.transitioning = false;
    }
  }

  async advanceToChapter(nextChapter) {
    if (this.transitioning) return;
    const prevChapter = gameState.state.currentChapter;
    const meta = CHAPTERS[nextChapter - 1];
    if (!meta) return;
    this.transitioning = true;
    inputManager.setBlocked(true);
    gameState.completeChapter(prevChapter);
    if (gameState.state.currentChapter !== nextChapter) {
      gameState.state.currentChapter = nextChapter;
      gameState.save();
    }
    audioManager.playReconstruct();

    try {
      await TransitionManager.fadeOut(420);
      this.loadArea(meta.startArea);
      TransitionManager.showChapterTitleCard(meta.subtitle, meta.title);
      await TransitionManager.fadeIn(420);
      this.hud?.showToast(`${meta.subtitle}: ${meta.title}`, 3600);
    } finally {
      if (this.dialogueSystem?.active) inputManager.clearAll();
      else inputManager.setBlocked(false);
      this.transitioning = false;
    }
  }

  update(_time, dtMs) {
    if (inputManager.consumePause() && !this.dialogueSystem.active && !inputManager.blocked) {
      this.openPause();
      inputManager.endFrame();
      return;
    }

    if (!this.dialogueSystem.active && !inputManager.blocked) {
      if (inputManager.consumeLantern()) {
        this.toggleLantern();
      }
      if (inputManager.consumeInteract()) {
        this.handleInteract();
      }
    }

    const lanternActive = this.lanternSystem.isActive();

    for (const echo of this.levelBuilder.echoes) {
      echo.update(dtMs, this.player, lanternActive);
    }

    this.player.update(dtMs, inputManager, {
      hasLantern: gameState.state.hasLantern,
      lanternActive,
      surface: this.footstepSurfaceFor(this.currentArea?.id)
    });

    for (const hz of this.currentArea?.hazards || []) {
      if (!gameState.getFlag(hz.requiresNotFlag)) {
        if (Math.abs(this.player.x - hz.x) < hz.w * 0.42 && this.player.y >= this.currentArea.floorY + 12) {
          audioManager.playPuzzleFail();
          this.player.setPosition(hz.respawn.x, hz.respawn.y);
          this.hud?.showToast('The gap is too wide! Use the Memory Lantern [F] to restore the bridge.');
        }
      }
    }

    this.lanternSystem.update(dtMs, this.player, this.interactionSystem.items);
    const { nearest, mothClue } = this.interactionSystem.findNearest(this.player.x, this.player.y, lanternActive);
    this.hud?.setPrompt(nearest ? nearest.def.label : null);
    this.moth.setGuideTarget(mothClue);
    this.moth.update(dtMs, this.player.x, this.player.y, this.player.sprite.flipX);

    this.hud?.refresh(this.currentArea?.name || '');

    inputManager.endFrame();
  }

  cleanup() {
    if (this.unsubState) {
      this.unsubState();
      this.unsubState = null;
    }
    if (this.invKeyHandler) {
      window.removeEventListener('keydown', this.invKeyHandler);
      this.invKeyHandler = null;
    }
    this.dialogueSystem?.stop();
    audioManager.stopLanternHum();
    this.hud?.destroy();
    this.interactionSystem?.clear();
    this.levelBuilder?.clear();
    this.moth?.destroy();
    this.player?.destroy();
  }
}
