export const CHAPTER_1_AREAS = {
  shore_beach: {
    id: 'shore_beach',
    chapter: 1,
    name: 'The Silent Shore',
    worldWidth: 1920,
    floorY: 575,
    defaultSpawn: { x: 190, y: 575 },
    parallax: [
      { key: 'ch1_shore_sky', scroll: 0.1, depth: 1, w: 1280 },
      { key: 'ch1_shore_far', scroll: 0.26, depth: 2, w: 1520 },
      { key: 'ch1_shore_sea', scroll: 0.45, depth: 3, w: 1640 },
      { key: 'ch1_shore_ground', scroll: 1.0, depth: 4, w: 1920 }
    ],
    foreground: { key: 'ch1_shore_fg', scroll: 1.12, depth: 50, w: 1920 },
    weather: 'mist',
    platforms: [
      { x: 1710, y: 525, w: 260, h: 24 }
    ],
    props: [
      { key: 'prop_rowboat', x: 320, y: 616, scale: 0.92, depth: 12 },
      { key: 'prop_signpost', x: 930, y: 575, scale: 0.62, depth: 12 },
      { key: 'prop_crate_small', x: 560, y: 575, scale: 0.46, depth: 12 },
      { key: 'prop_anchor', x: 1260, y: 576, scale: 0.5, depth: 12 },
      { key: 'ruin_steps', x: 1680, y: 576, scale: 0.72, depth: 11 }
    ],
    interactables: [
      { id: 'ch1_boat_inspect', type: 'inspect', x: 330, y: 565, label: 'Inspect Stranded Rowboat', dialogueId: 'ch1_boat' },
      { id: 'ch1_signpost_inspect', type: 'inspect', x: 930, y: 565, label: 'Read Weathered Signpost', dialogueId: 'ch1_signpost' },
      { id: 'ch1_shore_moth_clue', type: 'memory_fragment', memoryId: 'mem_shore_arrival', x: 1380, y: 530, sprite: 'obj_moth_emblem', hiddenUntilLantern: false, label: 'Examine Glowing Emblem', dialogueId: 'ch1_emblem_found' },
      { id: 'to_memory_chamber', type: 'portal', x: 1790, y: 515, label: 'Enter Sea-Cave Vault', targetArea: 'memory_chamber', targetSpawn: { x: 160, y: 595 } }
    ]
  },
  memory_chamber: {
    id: 'memory_chamber', chapter: 1, name: 'Memory Chamber Vault', worldWidth: 1280, floorY: 595, defaultSpawn: { x: 160, y: 595 },
    background: 'ch1_memory_chamber', weather: 'none',
    props: [{ key: 'shrine_cyan', activeKey: 'shrine_gold', flag: 'ch1_shrine_active', x: 900, y: 596, scale: 0.65, depth: 12 }],
    interactables: [
      { id: 'ch1_lantern_pickup', type: 'lantern_pickup', x: 350, y: 575, sprite: 'obj_memory_lantern', label: 'Pick Up Memory Lantern', dialogueId: 'ch1_lantern_found' },
      { id: 'ch1_vault_rune', type: 'memory_scan_puzzle', puzzleId: 'puz_ch1_vault_rune', x: 700, y: 575, sprite: 'obj_gold_crystal', hiddenUntilLantern: true, requiresLantern: true, reconstructFlag: 'ch1_shrine_active', label: 'Scan Rune Sigil [Lantern]', dialogueId: 'ch1_seal_unlocked' },
      { id: 'back_to_shore', type: 'portal', x: 90, y: 580, label: 'Return to Shore Beach', targetArea: 'shore_beach', targetSpawn: { x: 1730, y: 513 } },
      { id: 'to_broken_pier', type: 'portal', x: 1160, y: 580, requiresFlag: 'ch1_shrine_active', lockedMessage: 'The inner seal glows faintly. Activate the rune sigil with your Lantern [F].', label: 'Descend to Broken Pier', targetArea: 'broken_pier', targetSpawn: { x: 130, y: 520 } }
    ]
  },
  broken_pier: {
    id: 'broken_pier', chapter: 1, name: 'The Broken Pier', worldWidth: 1280, floorY: 520, defaultSpawn: { x: 130, y: 520 },
    background: 'ch1_broken_pier', weather: 'mist',
    hazards: [{ x: 560, y: 545, w: 220, h: 140, requiresNotFlag: 'ch1_pier_rebuilt', respawn: { x: 240, y: 520 } }],
    props: [{ key: 'prop_rope_coil', x: 930, y: 520, scale: 0.52, depth: 12 }],
    interactables: [
      { id: 'ch1_pier_memory_1', type: 'memory_fragment', memoryId: 'mem_pier_departure', x: 320, y: 495, sprite: 'obj_journal_page', hiddenUntilLantern: true, requiresLantern: true, label: 'Capture Pier Memory', dialogueId: 'ch1_pier_memory' },
      { id: 'ch1_pier_reconstruct', type: 'reconstruct', puzzleId: 'puz_ch1_pier_bridge', x: 610, y: 505, requiresLantern: true, requiresMemory: 'mem_pier_departure', reconstructFlag: 'ch1_pier_rebuilt', label: 'Reconstruct Broken Pier [Lantern]', lockedMessage: 'You need the Pier Collapse memory to restore this structure.', dialogueId: 'ch1_pier_restored' },
      { id: 'ch1_clearing_memory', type: 'memory_fragment', memoryId: 'mem_crane_watch', x: 1040, y: 495, sprite: 'obj_compass', hiddenUntilLantern: true, requiresLantern: true, label: 'Capture Landing Memory', dialogueId: 'ch1_landing_memory' },
      { id: 'back_to_vault', type: 'portal', x: 70, y: 505, label: 'Climb to Memory Chamber', targetArea: 'memory_chamber', targetSpawn: { x: 1070, y: 595 } },
      { id: 'ch1_exit_to_ch2', type: 'portal', x: 1180, y: 505, requiresFlag: 'ch1_pier_rebuilt', lockedMessage: 'The broken section is too dangerous. Restore the pier memory first.', label: 'Continue Toward Village', targetArea: 'village_square', targetSpawn: { x: 150, y: 590 } }
    ]
  }
};
