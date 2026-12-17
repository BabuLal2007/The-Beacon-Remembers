export const CHAPTER_4_AREAS = {
  lighthouse_approach: {
    id: 'lighthouse_approach', chapter: 4, name: 'Lighthouse Cliff Trail', worldWidth: 1920, floorY: 590, defaultSpawn: { x: 150, y: 590 },
    parallax: [
      { key: 'ch4_approach_sky', scroll: 0.1, depth: 1, w: 1280 },
      { key: 'ch4_approach_tower', scroll: 0.3, depth: 2, w: 1500 },
      { key: 'ch4_approach_sea', scroll: 0.5, depth: 3, w: 1620 },
      { key: 'ch4_approach_path', scroll: 1.0, depth: 4, w: 1920 }
    ],
    foreground: { key: 'ch4_approach_fg', scroll: 1.12, depth: 50, w: 1920 },
    weather: 'mist',
    platforms: [{ x: 1280, y: 525, w: 260, h: 24 }],
    props: [
      { key: 'tripod_lantern', x: 760, y: 590, scale: 0.65, depth: 12 },
      { key: 'ruin_steps', x: 1260, y: 576, scale: 0.72, depth: 11 }
    ],
    interactables: [
      { id: 'ch4_trail_crystal', type: 'memory_fragment', memoryId: 'mem_keeper_oath', x: 760, y: 565, sprite: 'obj_gold_crystal', hiddenUntilLantern: true, requiresLantern: true, label: 'Capture Lighthouse Oath Crystal', dialogueId: 'ch4_trail_memory' },
      { id: 'to_lighthouse_door', type: 'portal', x: 1790, y: 575, label: 'Approach Lighthouse Doorway', targetArea: 'lighthouse_door', targetSpawn: { x: 160, y: 600 } }
    ]
  },
  lighthouse_door: {
    id: 'lighthouse_door', chapter: 4, name: 'Lighthouse Threshold', worldWidth: 1280, floorY: 600, defaultSpawn: { x: 160, y: 600 },
    background: 'ch4_lighthouse_door', weather: 'mist',
    props: [{ key: 'hand_switch', x: 640, y: 580, scale: 0.52, depth: 12 }],
    interactables: [
      { id: 'ch4_unlock_door', type: 'memory_scan_puzzle', puzzleId: 'puz_ch4_outer_door', x: 640, y: 575, requiresLantern: true, reconstructFlag: 'ch4_door_unlocked', label: 'Resonate Seal & Unlock Door [Lantern]', dialogueId: 'ch4_door_opened' },
      { id: 'to_entry_hall', type: 'portal', x: 1100, y: 585, requiresFlag: 'ch4_door_unlocked', lockedMessage: 'The lighthouse door is sealed. Resonate the mechanism with your Lantern [F].', label: 'Enter Lighthouse Hall', targetArea: 'entry_hall', targetSpawn: { x: 270, y: 605 } },
      { id: 'back_to_approach', type: 'portal', x: 90, y: 585, label: 'Return to Cliff Trail', targetArea: 'lighthouse_approach', targetSpawn: { x: 1710, y: 590 } }
    ]
  },
  entry_hall: {
    id: 'entry_hall', chapter: 4, name: 'Lighthouse Entry Hall', worldWidth: 1280, floorY: 605, defaultSpawn: { x: 270, y: 605 },
    background: 'ch4_entry_hall', weather: 'dust',
    props: [{ key: 'prop_chair', x: 940, y: 605, scale: 0.5, depth: 12 }],
    interactables: [
      { id: 'ch4_pickup_gear', type: 'puzzle_item', itemId: 'part_gear_large', x: 620, y: 585, sprite: 'obj_copper_gear', label: 'Collect Copper Gear', dialogueId: 'ch4_found_gear' },
      { id: 'ch4_hall_memory', type: 'memory_fragment', memoryId: 'mem_lighthouse_builders', x: 940, y: 575, sprite: 'obj_journal_page', hiddenUntilLantern: true, requiresLantern: true, label: "Capture Keeper's Final Journey Memory", dialogueId: 'ch4_hall_memory' },
      { id: 'to_upper_stairs', type: 'portal', x: 1130, y: 590, label: 'Climb Upper Stairs', targetArea: 'upper_stairs', targetSpawn: { x: 180, y: 605 } },
      { id: 'back_to_door', type: 'portal', x: 110, y: 590, label: 'Return to Threshold', targetArea: 'lighthouse_door', targetSpawn: { x: 895, y: 600 } }
    ]
  },
  upper_stairs: {
    id: 'upper_stairs', chapter: 4, name: 'Upper Watchroom Stairs', worldWidth: 1280, floorY: 605, defaultSpawn: { x: 180, y: 605 },
    background: 'ch4_stairs_upper', weather: 'dust',
    platforms: [{ x: 980, y: 515, w: 320, h: 24 }],
    props: [{ key: 'ruin_steps', x: 900, y: 605, scale: 0.72, depth: 11 }],
    interactables: [
      { id: 'ch4_pickup_crank', type: 'puzzle_item', itemId: 'part_crank', x: 620, y: 585, sprite: 'obj_iron_crank', label: 'Collect Iron Crank', dialogueId: 'ch4_found_crank' },
      { id: 'ch4_pickup_fresnel', type: 'puzzle_item', itemId: 'part_fresnel', x: 1040, y: 500, sprite: 'obj_beacon_lens', label: 'Collect Fresnel Lens Piece', dialogueId: 'ch4_found_fresnel' },
      { id: 'to_lens_room', type: 'portal', x: 1140, y: 590, label: 'Enter Lens Room', targetArea: 'lens_room', targetSpawn: { x: 190, y: 605 } },
      { id: 'back_to_entry_hall', type: 'portal', x: 100, y: 590, label: 'Return to Entry Hall', targetArea: 'entry_hall', targetSpawn: { x: 940, y: 605 } }
    ]
  },
  lens_room: {
    id: 'lens_room', chapter: 4, name: 'The Lens Room', worldWidth: 1280, floorY: 605, defaultSpawn: { x: 190, y: 605 },
    background: 'ch4_lens_room', weather: 'sparkles',
    props: [{ key: 'beacon_mechanism', x: 640, y: 605, scale: 0.8, depth: 12 }],
    interactables: [
      { id: 'ch4_final_memory', type: 'memory_fragment', memoryId: 'mem_keeper_sacrifice', x: 430, y: 575, sprite: 'obj_silver_locket', hiddenUntilLantern: true, requiresLantern: true, label: "Capture Beacon's Heart Memory", dialogueId: 'ch4_keeper_memory_found' },
      { id: 'ch4_activate_beacon', type: 'beacon_assembly', puzzleId: 'puz_ch4_final_beacon', x: 640, y: 585, requiresLantern: true, requiresAllMemories: true, requiresFlags: ['ch4_door_unlocked'], requiredItems: ['part_gear_large', 'part_crank', 'part_fresnel'], label: 'Assemble & Activate the Beacon [Lantern]', lockedMessage: 'The mechanism needs Copper Gear, Iron Crank, Fresnel Lens, and all 12 memories.', dialogueId: 'ch4_beacon_activated' },
      { id: 'back_to_stairs', type: 'portal', x: 100, y: 590, label: 'Return to Stairs', targetArea: 'upper_stairs', targetSpawn: { x: 1090, y: 503 } }
    ]
  }
};
