# The Beacon Remembers — Second Pass QA Report

Date: 2026-03-13 (local)  
Workspace: `D:\New folder` (not a git repo)  
Scope: code inspection + deterministic tests + production build/preview + real in-app browser QA against `http://localhost:4173/` (tab `tab_9d5fc4a6-9c8b-413e-9ce2-b43b55537754`).

## Environment / baseline
- Node `v20.18.0`, npm `10.8.2` (verified earlier in session).
- Install state: `node_modules` already present.
- Build: `npm run build` **PASS** (Vite 6.4.6, 47 modules, built successfully; latest build `dist/assets/index-DvhlVmit.js`).
- Tests: `node --test tests` **PASS** (`13/13` pass, `0` fail) after regression additions.
- Preview: `npx vite preview --host 127.0.0.1 --port 4173 --strictPort` served HTTP 200 earlier (`/` -> 200). Browser loaded menu with 163 textures and no console warnings/errors after clean reload.

## Evidence-backed results

### Automated checks
| Check | Result | Evidence |
|---|---|---|
| `node --test tests` | PASS | 13 tests passed, 0 failed (after fixes/regressions). |
| `npm run build` | PASS | Vite production build completed (`✓ built`). |
| Preview server | PASS | `http://localhost:4173/` HTTP 200; browser loaded title/menu. |
| Browser console on menu load | PASS | `console(warning+)` empty after cache-clear reload. |
| Manifest/asset existence tests | PASS | `tests/gameSystems.test.js` includes manifest/image existence and reference checks; all passed. |

### Real browser QA (evidence)
Browser automation used in-app browser tools + exposed diagnostics (`window.__BEACON_GAME__`, `__BEACON_STATE__`, `__BEACON_INPUT__`, `__BEACON_AUDIO__`) and DOM inspection.

| Area | Result | Evidence |
|---|---|---|
| Menu / new game / opening cinematic | PASS | Fresh load showed menu buttons (New Game/Chapter Selection/Settings/Credits). New Game opened cinematic (`./assets/cinematics/opening_arrival.png`, Chapter I caption). BEGIN click dismissed cinematic; gameplay active at `shore_beach` spawn (190,575), no console errors. |
| Ch1 shore interactions + portal | PASS | `ch1_boat_inspect` + `ch1_signpost_inspect` dialogues advanced and closed. `ch1_shore_moth_clue` granted `mem_shore_arrival` (memory count 1). Portal `to_memory_chamber` transitioned to `memory_chamber` (160,595). |
| Ch1 lantern/rune/gating | PASS | `ch1_lantern_pickup` cinematic+dialogue completed; `hasLantern=true`, inventory contained `memory_lantern`, toast shown. Locked `to_broken_pier` attempt stayed in area and showed locked toast. Lantern toggle on (charge 98). `ch1_vault_rune` with lantern active set `ch1_shrine_active` and updated objective. Portal to `broken_pier` succeeded. |
| Ch1 pier hazard/rebuild/memories/exit | PASS | Hazard test before rebuild respawned player to (240,520). `ch1_pier_memory_1` granted `mem_pier_departure`. Reconstruct `ch1_pier_reconstruct` (from safe side, lantern on) set `ch1_pier_rebuilt` and updated objective. Post-rebuild hazard test no respawn (player remained at 640,520 on floor). `ch1_clearing_memory` granted `mem_crane_watch`. Exit portal to `village_square` advanced chapter state (`chapter=2`, `completed=[1]`, `unlocked=[1,2]`, lantern preserved). |
| Ch2 well/restore/cottage/keeper/study flow | PASS | Locked courtyard gate blocked before conditions with locked toast. `ch2_well_memory` granted `mem_village_well`; `ch2_restore_village` set `ch2_village_restored`, background switched to `ch2_village_lit`, objective updated. Cottage locked-study portal blocked before hearth memory; `ch2_cottage_memory` granted `mem_keeper_logbook`; entering study succeeded. Keeper NPC spawned from `npcs` data (`keeper_cane` at 520,600, indicator visible) and was interactable (`npc_keeper` target). Desk blocked before talking to keeper (`lockedMessage` toast). First keeper talk opened dialogue choices, set `ch2_met_keeper`, changed pose to `keeper_point`, hid indicator; repeat talk used repeat dialogue path. Desk unlock (`ch2_study_desk`) solved puzzle, set `ch2_study_solved`, granted `ornate_key`. Map inspect dialogue worked. Exits/returns worked. |
| Ch2 fountain sequence + chapter transition | PASS | Locked fountain sequence showed locked toast before memory. Fountain memory granted `mem_courtyard_toys`. Wrong sequence first token (`Tide`) produced “did not resonate” failure feedback; correct `Dawn->Tide->Beacon` solved (`puz_ch2_fountain_ring`), set `ch2_fountain_restored`, shrine prop switched to `shrine_gold`. Portal `ch2_exit_to_ch3` advanced to `storm_terrace` (`chapter=3`, completed `[1,2]`, unlocked `[1,2,3]`), chapter title card/ambience hooks executed (no console errors), blocked cleared after transition. |
| Ch3 echo/terrace/bridge/ruins/beacon stone | PASS (with noted automation caveat) | Storm terrace echo existed (`echo_terrace`, not pacified). `ch3_terrace_crystal` (lantern) pacified echo + granted `mem_terrace_storm` + set `ch3_terrace_cleared`. Bridge hazard respawned before rebuild (240,515). `ch3_bridge_memory` granted `mem_bridge_masons`; bridge reconstruct set `ch3_bridge_rebuilt`, bridge background switched to rebuilt, objective updated; post-rebuild gap crossing did not respawn. `ch3_cavern_memory` inspect worked. `ch3_crystal_puzzle` solved (lantern), set `ch3_cavern_cleared`, pacified cavern echo, granted `mem_cliff_watch`. `ch3_beacon_stone_activate` solved and set `ch3_beacon_stone_active` (prop switched to gold). Portal `ch3_exit_to_ch4` advanced to `lighthouse_approach` (`chapter=4`, completed `[1,2,3]`, unlocked `[1,2,3,4]`). |
| Ch4 full path to ending | PASS | Trail crystal granted `mem_keeper_oath`. Door unlock (`puz_ch4_outer_door`) set `ch4_door_unlocked` and objective advanced. Gear pickup granted `part_gear_large`, hall memory granted `mem_lighthouse_builders`, crank/fresnel pickups granted required parts. Final memory granted `mem_keeper_sacrifice` (total 11 before final memory in scripted run; all 12 present at activation check). Beacon activation required lantern+items+memories+door flag; wrong first sequence token gave failure feedback, correct `Gear->Crank->Lens` solved, dialogue/cinematic played, ending scene loaded. Ending overlay showed **“Memories Restored: 12 / 12 • All Four Chapters Completed”** and buttons `Return to Main Menu` / `Replay Chapters`. State: `game_completed=true`, `completedChapters=[1,2,3,4]`, `memories=12`. |
| Pause/settings save plumbing (partial) | PARTIAL PASS | Pause scene activated during one scripted Ch4 segment and Resume returned to GameplayScene (scene paused/resumed correctly). Settings object persisted in state (`master/music/ambient/sfx/dialogue`, subtitles, textSpeed, screenShake, visualEffects, mobileControls). No full browser-UI sweep of settings modal/chapter-select/mobile touch/audio-listening was completed in this pass. |
| Console/network errors | PASS (observed sessions) | No console warnings/errors on clean menu load and no browser-network 4xx/failed requests observed in checked session. No runtime console errors during scripted playthrough to ending. |

## Bugs found and fixed in this pass
| Bug | Root cause | Fix |
|---|---|---|
| Missing textures for level-referenced keys (17) | `assetsManifest.js` lacked aliases/keys used by level data (`obj_*`/`prop_*`/`beacon_*`) though equivalent art existed. | Added explicit manifest aliases to existing authored assets in `src/config/assetsManifest.js` (no asset deletions; no SOURCE_ASSETS changes). |
| Portal transitions didn’t advance chapter progression/state | `GameplayScene.travelThroughPortal()` only loaded target area; cross-chapter portals (`ch1_exit_to_ch2`, `ch2_exit_to_ch3`, `ch3_exit_to_ch4`) never completed/unlocked chapter or updated chapter state/ambience/title card. | Added async portal transition flow that completes previous chapter, ensures target chapter unlock/current chapter state, loads area, plays chapter title card/toast, and blocks input during transition (`src/scenes/GameplayScene.js`). |
| Missing interaction handlers for `puzzle_item` / `beacon_assembly` and missing precondition checks | `handleInteract()` had no `puzzle_item` branch and no real `beacon_assembly` handling; also lacked `requiresFlags` and `requiresAllMemories` checks. Ch4 crank/gear/fresnel pickups and final activation path were unsafe/incomplete. | Added `puzzle_item` pickup branch, `beacon_assembly`/`final_beacon` activation flow (sequence puzzle + cinematic + chapter completion + EndingScene transition), and precondition guards for `requiresFlags`/`requiresAllMemories` (`src/scenes/GameplayScene.js`). |
| Keeper NPC not spawned/interactable from level data | `LevelBuilder` only read singular `areaDef.npc`; Ch2 used `npcs: [...]`. Interaction system never registered NPC targets. | `LevelBuilder` now supports `npc` or `npcs` array; `InteractionSystem` synthesizes NPC talk targets and marks NPC badge style (`src/levels/LevelBuilder.js`, `src/systems/InteractionSystem.js`). |
| Input leakage around modals/transitions | `InputManager.setBlocked()` cleared keys only when blocking; consumed actions didn’t guard while blocked. | Clear input state on both block/unblock and ignore `consumeInteract/consumePause` while blocked (`src/systems/InputManager.js`). |
| Duplicate Ch3 memory reward / broken objective gating | `ch3_crystal_puzzle` awarded `mem_cliff_watch` while `ch3_cavern_memory` also granted it; Chapter 3 objective checked nonexistent `ch3_passage_unlocked`. | Removed duplicate memory reward; converted cavern memory to inspect clue; updated Ch3 objective logic to use `ch3_cavern_cleared`/`ch3_beacon_stone_active` (`src/levels/Chapter3Passage.js`, `src/scenes/GameplayScene.js`). |
| Ch2 flow/objective inconsistencies | Objective text didn’t match actual sequence/gating; study desk was not a meaningful puzzle interaction and courtyard gate didn’t require study completion; fountain was modeled as `reconstruct` but puzzle is a sequence. | Reworked Chapter 2 objective progression to follow actual state (memories/flags), gated courtyard on study solved, made study desk a lantern puzzle granting ornate key, changed fountain to `sequence_puzzle` (`src/scenes/GameplayScene.js`, `src/levels/Chapter2Village.js`). |
| Minor data mismatch | `ch1_clearing_memory` used `ch1_pier_memory` dialogue id inconsistently. | Pointed to `ch1_landing_memory` (`src/levels/Chapter1Shore.js`). |

## Regression tests added/strengthened
Updated existing tests (no assertions weakened):
- `tests/gameSystems.test.js`
  - verifies every level/weather texture reference resolves to a manifest key
  - verifies every interaction type used in level data has a `GameplayScene.handleInteract` branch
  - verifies `keeper_study` NPC target is synthesized and interactable
  - verifies `InputManager` blocking clears/leaks no interaction/pause presses
- `tests/progressionPlaythrough.test.js`
  - verifies `requiresFlags` and `requiresAllMemories` preconditions in simulation
  - verifies every memory is awarded exactly once across interactions

## Remaining / not fully verified (honest limitations)
- **Visual asset inspection limitation (model/tooling):** I cannot visually inspect PNGs/screenshots for watermark remnants, composition, or subtle art defects. The code-level/runtime reference checks pass, and no manifest/file-missing issues remain, but watermark/visual-quality review is **not fully human-verified**.
- **Mobile/touch/audio qualitative QA not fully completed:** Mobile controls exist in code and settings include mobile mode; audio is procedural WebAudio with unlock hooks. I did not complete a full touch-device pass, responsive safe-area screenshot audit, or human listening pass for mix/ducking/music quality.
- **Full clean-run manual UX sweep not completed after final Ch2 objective tweak:** Ending was reached and key chapter flows were exercised in browser (including chapter transitions, puzzles, NPC, hazard, rebuild, pickups, final sequence). A fresh end-to-end human playthrough from menu to ending on the final build is still recommended.
- **Known automation artifacts observed:** during scripted browser automation, a PauseScene activation occurred once in Ch4 (likely input/key simulation artifact); Resume worked. Also direct DOM keyboard events were required for gameplay input because browser key injection did not always map to Phaser/InputManager codes as expected. These were automation-method issues; no console errors were observed.
- **SOURCE_ASSETS watermark cleanup not performed by this pass:** `SOURCE_ASSETS/` was left untouched (as required). Prior session notes mention some runtime copies were cleaned; I did not modify runtime images in this pass.

## Files changed this pass (primary)
- `src/config/assetsManifest.js`
- `src/scenes/GameplayScene.js`
- `src/systems/InputManager.js`
- `src/levels/LevelBuilder.js`
- `src/systems/InteractionSystem.js`
- `src/levels/Chapter1Shore.js`
- `src/levels/Chapter2Village.js`
- `src/levels/Chapter3Passage.js`
- `src/levels/Chapter4Beacon.js`
- `tests/gameSystems.test.js`
- `tests/progressionPlaythrough.test.js`
- `qa/SECOND_PASS_REPORT.md` (this report)

## Recommended next manual checks
1. Fresh browser run (`npm run preview`) from New Game to Ending, no automation, verifying every prompt/toast/objective reads naturally.
2. Mobile emulation/touch pass (move/jump/interact/lantern/pause/inventory) and safe-area/responsive layout at narrow/tall sizes.
3. Human visual pass on runtime art (especially any previously watermarked assets) and confirm no unintended watermark text/logos remain.
4. Human audio pass (unlock, ambience changes per chapter/area, lantern hum/scan, puzzle fail/solve, footsteps, dialogue ducking, ending). 
