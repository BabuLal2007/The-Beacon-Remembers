export const CHAPTER_2_AREAS = {
  village_square: {
    id: 'village_square',
    chapter: 2,
    name: 'The Forgotten Village Square',
    worldWidth: 1280,
    floorY: 590,
    defaultSpawn: { x: 150, y: 590 },
    background: 'ch2_village_dark',
    altBackground: 'ch2_village_lit',
    altBackgroundFlag: 'ch2_village_restored',
    weather: 'mist',
    props: [
      { key: 'shrine_cyan', activeKey: 'shrine_gold', flag: 'ch2_village_restored', x: 485, y: 590, scale: 0.62, depth: 12 },
      { key: 'prop_crate_large', x: 860, y: 590, scale: 0.45, depth: 12 }
    ],
    interactables: [
      {
        id: 'ch2_well_memory',
        type: 'memory_fragment',
        memoryId: 'mem_village_well',
        x: 525,
        y: 550,
        sprite: 'obj_pocket_watch',
        hiddenUntilLantern: true,
        requiresLantern: true,
        label: 'Capture Village Well Memory',
        dialogueId: 'ch2_well_memory'
      },
      {
        id: 'ch2_restore_village',
        type: 'reconstruct',
        puzzleId: 'puz_ch2_village_light',
        x: 485,
        y: 575,
        requiresLantern: true,
        requiresMemory: 'mem_village_well',
        reconstructFlag: 'ch2_village_restored',
        label: 'Rekindle Village Square Memory [Lantern]',
        lockedMessage: 'Activate the Memory Lantern [F] near the stone well to uncover the hidden keepsake.',
        dialogueId: 'ch2_village_lit'
      },
      {
        id: 'to_cottage_ext',
        type: 'portal',
        x: 1170,
        y: 575,
        label: "Walk to Keeper's Cottage",
        targetArea: 'cottage_ext',
        targetSpawn: { x: 150, y: 590 }
      },
      {
        id: 'to_courtyard',
        type: 'portal',
        x: 90,
        y: 575,
        requiresFlags: ['ch2_village_restored', 'ch2_study_solved'],
        lockedMessage: 'Speak with the Keeper and unlock his desk before seeking the courtyard.',
        label: 'Enter Courtyard Arch',
        targetArea: 'courtyard',
        targetSpawn: { x: 140, y: 595 }
      }
    ]
  },

  cottage_ext: {
    id: 'cottage_ext',
    chapter: 2,
    name: "Fisherman's Cottage",
    worldWidth: 1280,
    floorY: 590,
    defaultSpawn: { x: 150, y: 590 },
    background: 'ch2_cottage_ext',
    weather: 'mist',
    props: [
      { key: 'prop_wheelbarrow', x: 450, y: 590, scale: 0.56, depth: 12 },
      { key: 'prop_cart', x: 960, y: 590, scale: 0.58, depth: 12 }
    ],
    interactables: [
      {
        id: 'ch2_cottage_memory',
        type: 'memory_fragment',
        memoryId: 'mem_keeper_logbook',
        x: 620,
        y: 555,
        sprite: 'obj_lantern_oil',
        hiddenUntilLantern: true,
        requiresLantern: true,
        label: 'Capture Cottage Hearth Memory',
        dialogueId: 'ch2_cottage_memory'
      },
      {
        id: 'to_keeper_study',
        type: 'portal',
        x: 760,
        y: 575,
        requiresMemory: 'mem_keeper_logbook',
        lockedMessage: "The cottage door is sealed by grief. Rekindle the hearth memory first.",
        label: "Enter Keeper's Study",
        targetArea: 'keeper_study',
        targetSpawn: { x: 210, y: 600 }
      },
      {
        id: 'back_to_village',
        type: 'portal',
        x: 90,
        y: 575,
        label: 'Return to Village Square',
        targetArea: 'village_square',
        targetSpawn: { x: 1090, y: 590 }
      }
    ]
  },

  keeper_study: {
    id: 'keeper_study',
    chapter: 2,
    name: "The Keeper's Study",
    worldWidth: 1280,
    floorY: 600,
    defaultSpawn: { x: 210, y: 600 },
    background: 'ch2_keeper_study',
    weather: 'dust',
    props: [
      { key: 'prop_chair', x: 940, y: 600, scale: 0.52, depth: 12 }
    ],
    npcs: [
      { type: 'keeper', x: 520, y: 600, dialogueId: 'ch2_keeper_intro' }
    ],
    interactables: [
      {
        id: 'ch2_study_desk',
        type: 'memory_scan_puzzle',
        puzzleId: 'puz_ch2_study_desk',
        x: 860,
        y: 565,
        sprite: 'obj_journal_page',
        hiddenUntilLantern: true,
        requiresLantern: true,
        requiresFlag: 'ch2_met_keeper',
        reconstructFlag: 'ch2_study_solved',
        rewardItem: 'ornate_key',
        label: "Unlock Keeper's Desk [Lantern]",
        lockedMessage: 'The Keeper watches from the hearth. Speak with him first.',
        dialogueId: 'ch2_study_unlocked'
      },
      {
        id: 'ch2_study_map',
        type: 'inspect',
        x: 1080,
        y: 575,
        label: 'Examine Sea Chart',
        dialogueId: 'ch2_study_map'
      },
      {
        id: 'exit_study',
        type: 'portal',
        x: 110,
        y: 585,
        label: 'Exit to Cottage',
        targetArea: 'cottage_ext',
        targetSpawn: { x: 745, y: 590 }
      }
    ]
  },

  courtyard: {
    id: 'courtyard',
    chapter: 2,
    name: 'Memory Fountain Courtyard',
    worldWidth: 1280,
    floorY: 595,
    defaultSpawn: { x: 140, y: 595 },
    background: 'ch2_courtyard',
    weather: 'petals',
    props: [
      { key: 'shrine_cyan', activeKey: 'shrine_gold', flag: 'ch2_fountain_restored', x: 650, y: 595, scale: 0.7, depth: 12 }
    ],
    interactables: [
      {
        id: 'ch2_fountain_memory',
        type: 'memory_fragment',
        memoryId: 'mem_courtyard_toys',
        x: 640,
        y: 555,
        sprite: 'obj_music_box',
        hiddenUntilLantern: true,
        requiresLantern: true,
        label: 'Capture Fountain Song Memory',
        dialogueId: 'ch2_courtyard_memory'
      },
      {
        id: 'ch2_restore_fountain',
        type: 'sequence_puzzle',
        puzzleId: 'puz_ch2_fountain_ring',
        x: 650,
        y: 575,
        requiresLantern: true,
        requiresMemory: 'mem_courtyard_toys',
        reconstructFlag: 'ch2_fountain_restored',
        label: 'Solve Memory Fountain Sequence [Lantern]',
        lockedMessage: 'The fountain holds a silent song. Find its keepsake memory first.',
        dialogueId: 'ch2_gate_opened'
      },
      {
        id: 'back_to_square',
        type: 'portal',
        x: 90,
        y: 580,
        label: 'Return to Village Square',
        targetArea: 'village_square',
        targetSpawn: { x: 150, y: 590 }
      },
      {
        id: 'ch2_exit_to_ch3',
        type: 'portal',
        x: 1180,
        y: 580,
        requiresFlag: 'ch2_fountain_restored',
        lockedMessage: 'The mountain pass remains clouded. Restore the courtyard fountain memory.',
        label: 'Ascend Toward Cliffs',
        targetArea: 'storm_terrace',
        targetSpawn: { x: 140, y: 570 }
      }
    ]
  }
};
