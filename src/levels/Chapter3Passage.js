export const CHAPTER_3_AREAS = {
  storm_terrace: {
    id: 'storm_terrace',
    chapter: 3,
    name: 'Stormy Cliff Terrace',
    worldWidth: 1280,
    floorY: 570,
    defaultSpawn: { x: 140, y: 570 },
    background: 'ch3_storm_terrace',
    weather: 'storm',
    echoes: [
      { id: 'echo_terrace', x: 780, y: 565, minX: 480, maxX: 960 }
    ],
    props: [
      { key: 'cage_locked', activeKey: 'cage_unlocked', flag: 'ch3_terrace_cleared', x: 960, y: 570, scale: 0.65, depth: 13 }
    ],
    interactables: [
      {
        id: 'ch3_terrace_crystal',
        type: 'memory_scan_puzzle',
        puzzleId: 'puz_ch3_terrace_cage',
        x: 960,
        y: 555,
        sprite: 'obj_gold_crystal',
        hiddenUntilLantern: false,
        requiresLantern: true,
        reconstructFlag: 'ch3_terrace_cleared',
        pacifyEcho: 'echo_terrace',
        rewardMemory: 'mem_terrace_storm',
        label: 'Unbind Storm Memory Crystal [Lantern]',
        dialogueId: 'ch3_echo_pacified'
      },
      {
        id: 'to_broken_bridge',
        type: 'portal',
        x: 1170,
        y: 555,
        requiresFlag: 'ch3_terrace_cleared',
        lockedMessage: "The Drowned Echo's chill seals the cliff pass. Unbind the memory crystal with your Lantern [F].",
        label: 'Cross to Broken Stone Bridge',
        targetArea: 'broken_bridge',
        targetSpawn: { x: 140, y: 515 }
      }
    ]
  },

  broken_bridge: {
    id: 'broken_bridge',
    chapter: 3,
    name: 'The Broken Stone Bridge',
    worldWidth: 1280,
    floorY: 515,
    defaultSpawn: { x: 140, y: 515 },
    background: 'ch3_bridge_broken',
    altBackground: 'ch3_bridge_rebuilt',
    altBackgroundFlag: 'ch3_bridge_rebuilt',
    weather: 'storm',
    hazards: [
      { x: 640, y: 545, w: 170, h: 160, requiresNotFlag: 'ch3_bridge_rebuilt', respawn: { x: 240, y: 515 } }
    ],
    props: [
      { key: 'prop_fallen_pillar', x: 760, y: 515, scale: 0.72, depth: 12 }
    ],
    interactables: [
      {
        id: 'ch3_bridge_memory',
        type: 'memory_fragment',
        memoryId: 'mem_bridge_masons',
        x: 420,
        y: 495,
        sprite: 'obj_copper_gear',
        hiddenUntilLantern: true,
        requiresLantern: true,
        label: 'Capture Bridge Collapse Memory',
        dialogueId: 'ch3_bridge_memory'
      },
      {
        id: 'ch3_bridge_reconstruct',
        type: 'reconstruct',
        puzzleId: 'puz_ch3_bridge',
        x: 640,
        y: 500,
        requiresLantern: true,
        requiresMemory: 'mem_bridge_masons',
        reconstructFlag: 'ch3_bridge_rebuilt',
        label: 'Reconstruct Stone Bridge [Lantern]',
        lockedMessage: 'The missing span needs a memory anchor before it can be rebuilt.',
        dialogueId: 'ch3_bridge_restored'
      },
      {
        id: 'back_to_terrace',
        type: 'portal',
        x: 90,
        y: 500,
        label: 'Return to Storm Terrace',
        targetArea: 'storm_terrace',
        targetSpawn: { x: 1090, y: 570 }
      },
      {
        id: 'to_cliff_ruins',
        type: 'portal',
        x: 1170,
        y: 500,
        requiresFlag: 'ch3_bridge_rebuilt',
        lockedMessage: 'The bridge gap is still broken. Rebuild it with lantern memory.',
        label: 'Climb to Cliff Ruins',
        targetArea: 'cliff_ruins',
        targetSpawn: { x: 160, y: 600 }
      }
    ]
  },

  cliff_ruins: {
    id: 'cliff_ruins',
    chapter: 3,
    name: 'Cliff Ruins & Sea Cavern',
    worldWidth: 1920,
    floorY: 600,
    defaultSpawn: { x: 160, y: 600 },
    parallax: [
      { key: 'ch3_passage_sky', scroll: 0.1, depth: 1, w: 1280 },
      { key: 'ch3_passage_far', scroll: 0.26, depth: 2, w: 1520 },
      { key: 'ch3_passage_sea', scroll: 0.48, depth: 3, w: 1620 },
      { key: 'ch3_passage_path', scroll: 1.0, depth: 4, w: 1920 }
    ],
    foreground: { key: 'ch3_passage_fg', scroll: 1.12, depth: 50, w: 1920 },
    weather: 'storm',
    echoes: [
      { id: 'echo_cavern', x: 980, y: 595, minX: 700, maxX: 1200 }
    ],
    platforms: [
      { x: 430, y: 540, w: 220, h: 24 },
      { x: 1530, y: 535, w: 260, h: 24 }
    ],
    props: [
      { key: 'beacon_stone', activeKey: 'shrine_gold', flag: 'ch3_beacon_stone_active', x: 1720, y: 600, scale: 0.66, depth: 12 },
      { key: 'ruin_steps', x: 430, y: 600, scale: 0.72, depth: 11 },
      { key: 'ruin_steps', x: 1500, y: 600, scale: 0.72, depth: 11 }
    ],
    interactables: [
      {
        id: 'ch3_cavern_memory',
        type: 'inspect',
        x: 440,
        y: 520,
        sprite: 'obj_rusty_key',
        hiddenUntilLantern: true,
        requiresLantern: true,
        label: 'Examine Rusty Key',
        dialogueId: 'ch3_key_memory'
      },
      {
        id: 'ch3_crystal_puzzle',
        type: 'memory_scan_puzzle',
        puzzleId: 'puz_ch3_ruin_shrine',
        x: 980,
        y: 585,
        sprite: 'obj_beacon_lens',
        hiddenUntilLantern: false,
        requiresLantern: true,
        reconstructFlag: 'ch3_cavern_cleared',
        pacifyEcho: 'echo_cavern',
        rewardMemory: 'mem_cliff_watch',
        label: 'Unbind Cavern Lens Crystal [Lantern]',
        dialogueId: 'ch3_echo_pacified'
      },
      {
        id: 'ch3_beacon_stone_activate',
        type: 'reconstruct',
        puzzleId: 'puz_ch3_beacon_stone',
        x: 1720,
        y: 585,
        requiresLantern: true,
        requiresFlag: 'ch3_cavern_cleared',
        reconstructFlag: 'ch3_beacon_stone_active',
        label: 'Activate Cliff Beacon Stone [Lantern]',
        lockedMessage: 'The beacon stone is dead. Clear the cavern echo and recover the lens memory.',
        dialogueId: 'ch3_shrine_restored'
      },
      {
        id: 'back_to_bridge',
        type: 'portal',
        x: 90,
        y: 585,
        label: 'Return to Broken Bridge',
        targetArea: 'broken_bridge',
        targetSpawn: { x: 1110, y: 515 }
      },
      {
        id: 'ch3_exit_to_ch4',
        type: 'portal',
        x: 1840,
        y: 585,
        requiresFlag: 'ch3_beacon_stone_active',
        lockedMessage: 'The final ascent is blocked by storm-dark. Activate the cliff beacon stone.',
        label: 'Ascend to Lighthouse',
        targetArea: 'lighthouse_approach',
        targetSpawn: { x: 150, y: 590 }
      }
    ]
  }
};
