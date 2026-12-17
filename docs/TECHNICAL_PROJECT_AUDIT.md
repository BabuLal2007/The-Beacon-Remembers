# Technical Project Audit — *The Beacon Remembers*

## Initial Workspace State
- **Root**: `d:\New folder`
- **Existing Code**: None (greenfield workspace containing only `SOURCE_ASSETS/Batch 01` through `Batch 05`).
- **Existing Package Manager / Config**: None prior to Prompt 1 setup.
- **Installed Runtime**: Node.js `v20.18.0`, npm `10.8.2` (`C:\Users\DELL\node-v20.18.0-win-x64`).

## Chosen Architecture
- **Engine**: Phaser `3.87.0` (2D Canvas/WebGL with Arcade Physics & responsive Scale Manager).
- **Build Tool**: Vite `6.0.0` (fast HMR dev server, `base: './'` static build for GitHub Pages / static hosts).
- **Language**: Modern ES Modules JavaScript (`type: "module"`).

## Directory Structure
```
d:\New folder/
├── SOURCE_ASSETS/            # Original 5 batches (75 PNGs) — READ-ONLY, untouched
├── public/
│   └── assets/               # Extracted & normalized game-ready sprites, backgrounds, UI icons, portraits
├── scripts/
│   └── extract-assets.ps1    # Reproducible, non-destructive asset slicer & normalizer
├── src/
│   ├── main.js               # Entry point & Phaser Game instantiation
│   ├── config/               # gameConfig, assetsManifest, chaptersConfig
│   ├── scenes/               # Boot, Preloader, MainMenu, ChapterSelect, Gameplay, Pause, Ending
│   ├── entities/             # Player (Apprentice), KeeperNPC, MemoryMoth, DrownedEcho
│   ├── systems/              # SaveManager, AudioManager, InputManager, LanternSystem, InteractionSystem, PuzzleSystem, DialogueSystem, CinematicSystem, TransitionManager, GameStateManager
│   ├── levels/               # Chapter1Shore, Chapter2Village, Chapter3Passage, Chapter4Beacon, LevelBuilder
│   ├── ui/                   # HUD, DialogueBox, SettingsModal, InventoryModal, MobileControls, CreditsModal
│   └── data/                 # dialogues, puzzles, memories, voiceScripts
├── docs/                     # Audit, mapping, QA, and deployment reports
├── tests/                    # Automated unit/integration tests (`node --test`)
├── index.html
├── package.json
└── vite.config.js
```
