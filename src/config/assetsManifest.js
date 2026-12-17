/**
 * Verified runtime asset manifest derived non-destructively from SOURCE_ASSETS/.
 * Every path maps 1:1 to a file extracted into public/assets/.
 */
export const ASSETS = {
  spritesheets: [
    { key: 'apprentice_idle', path: 'assets/characters/apprentice_idle.png', frameWidth: 256, frameHeight: 256 },
    { key: 'apprentice_walk', path: 'assets/characters/apprentice_walk.png', frameWidth: 256, frameHeight: 256 },
    { key: 'apprentice_run', path: 'assets/characters/apprentice_run.png', frameWidth: 256, frameHeight: 256 },
    { key: 'apprentice_jump', path: 'assets/characters/apprentice_jump.png', frameWidth: 256, frameHeight: 256 },
    { key: 'apprentice_actions', path: 'assets/characters/apprentice_actions.png', frameWidth: 256, frameHeight: 256 },
    { key: 'apprentice_lantern', path: 'assets/characters/apprentice_lantern.png', frameWidth: 256, frameHeight: 256 },
    { key: 'moth_fly', path: 'assets/characters/moth_fly.png', frameWidth: 192, frameHeight: 192 },
    { key: 'echo_float', path: 'assets/characters/echo_float.png', frameWidth: 256, frameHeight: 256 },
    { key: 'echo_actions', path: 'assets/characters/echo_actions.png', frameWidth: 256, frameHeight: 256 },
    { key: 'vfx_memory_ring', path: 'assets/vfx/memory_ring.png', frameWidth: 256, frameHeight: 256 },
    { key: 'vfx_beacon_flare', path: 'assets/vfx/beacon_flare.png', frameWidth: 256, frameHeight: 256 },
    { key: 'vfx_gear_reconstruct', path: 'assets/vfx/gear_reconstruct.png', frameWidth: 224, frameHeight: 224 },
    { key: 'vfx_gear_dissolve', path: 'assets/vfx/gear_dissolve.png', frameWidth: 224, frameHeight: 224 }
  ],
  images: {
    // UI & Cinematics
    title_logo: 'assets/ui/title_logo.png',
    cin_opening: 'assets/cinematics/opening_arrival.png',
    cin_lantern: 'assets/cinematics/lantern_discovery.png',
    cin_keeper_memory: 'assets/cinematics/keeper_memory.png',
    cin_ending: 'assets/cinematics/ending_sunrise.png',

    // Characters (non-sheet poses)
    keeper_cane: 'assets/characters/keeper_cane.png',
    keeper_key: 'assets/characters/keeper_key.png',
    keeper_point: 'assets/characters/keeper_point.png',
    keeper_read: 'assets/characters/keeper_read.png',
    moth_perched: 'assets/characters/moth_perched.png',

    // Portraits
    p_apprentice_neutral: 'assets/portraits/apprentice_neutral.png',
    p_apprentice_surprised: 'assets/portraits/apprentice_surprised.png',
    p_apprentice_determined: 'assets/portraits/apprentice_determined.png',
    p_apprentice_worried: 'assets/portraits/apprentice_worried.png',
    p_keeper_neutral: 'assets/portraits/keeper_neutral.png',
    p_keeper_sorrow: 'assets/portraits/keeper_sorrow.png',
    p_keeper_concerned: 'assets/portraits/keeper_concerned.png',
    p_keeper_warm: 'assets/portraits/keeper_warm.png',
    p_keeper_shocked: 'assets/portraits/keeper_shocked.png',
    p_keeper_stern: 'assets/portraits/keeper_stern.png',
    p_moth_curious: 'assets/portraits/moth_curious.png',
    p_moth_happy: 'assets/portraits/moth_happy.png',
    p_moth_startled: 'assets/portraits/moth_startled.png',
    p_moth_glowing: 'assets/portraits/moth_glowing.png',
    p_echo: 'assets/portraits/echo_portrait.png',

    // Chapter 1 Environments
    ch1_shore_sky: 'assets/env/ch1_shore_sky.png',
    ch1_shore_far: 'assets/env/ch1_shore_far.png',
    ch1_shore_sea: 'assets/env/ch1_shore_sea.png',
    ch1_shore_ground: 'assets/env/ch1_shore_ground.png',
    ch1_shore_fg: 'assets/env/ch1_shore_fg.png',
    ch1_shore_boat: 'assets/env/ch1_shore_boat.png',
    ch1_memory_chamber: 'assets/env/ch1_memory_chamber.png',
    ch1_broken_pier: 'assets/env/ch1_broken_pier.png',

    // Chapter 2 Environments
    ch2_village_dark: 'assets/env/ch2_village_dark.png',
    ch2_village_lit: 'assets/env/ch2_village_lit.png',
    ch2_cottage_ext: 'assets/env/ch2_cottage_ext.png',
    ch2_keeper_study: 'assets/env/ch2_keeper_study.png',
    ch2_courtyard: 'assets/env/ch2_courtyard.png',

    // Chapter 3 Environments
    ch3_storm_terrace: 'assets/env/ch3_storm_terrace.png',
    ch3_bridge_broken: 'assets/env/ch3_bridge_broken.png',
    ch3_bridge_rebuilt: 'assets/env/ch3_bridge_rebuilt.png',
    ch3_passage_sky: 'assets/env/ch3_passage_sky.png',
    ch3_passage_far: 'assets/env/ch3_passage_far.png',
    ch3_passage_sea: 'assets/env/ch3_passage_sea.png',
    ch3_passage_path: 'assets/env/ch3_passage_path.png',
    ch3_passage_fg: 'assets/env/ch3_passage_fg.png',

    // Chapter 4 Environments
    ch4_approach_sky: 'assets/env/ch4_approach_sky.png',
    ch4_approach_tower: 'assets/env/ch4_approach_tower.png',
    ch4_approach_sea: 'assets/env/ch4_approach_sea.png',
    ch4_approach_path: 'assets/env/ch4_approach_path.png',
    ch4_approach_fg: 'assets/env/ch4_approach_fg.png',
    ch4_exterior_full: 'assets/env/ch4_exterior_full.png',
    ch4_lighthouse_door: 'assets/env/ch4_lighthouse_door.png',
    ch4_entry_hall: 'assets/env/ch4_entry_hall.png',
    ch4_stairs_upper: 'assets/env/ch4_stairs_upper.png',
    ch4_lens_room: 'assets/env/ch4_lens_room.png',

    // Objects & Collectibles
    obj_gold_crystal: 'assets/objects/collectibles/gold_crystal.png',
    obj_cyan_crystal: 'assets/objects/collectibles/cyan_crystal.png',
    obj_memory_orb: 'assets/objects/collectibles/memory_orb.png',
    obj_ornate_key: 'assets/objects/collectibles/ornate_key.png',
    obj_lens_shard: 'assets/objects/collectibles/lens_shard.png',
    obj_memory_flower: 'assets/objects/collectibles/memory_flower.png',
    obj_pocket_watch: 'assets/objects/collectibles/pocket_watch.png',
    obj_moth_emblem: 'assets/objects/collectibles/moth_emblem.png',
    // Legacy aliases referenced by level data, resolved to the closest authored art.
    obj_memory_lantern: 'assets/objects/states/lantern_lit.png',
    obj_compass: 'assets/objects/mechanisms/compass_seal.png',
    obj_copper_gear: 'assets/objects/mech_parts/gear_large.png',
    obj_iron_crank: 'assets/objects/mech_parts/s_crank.png',
    obj_beacon_lens: 'assets/objects/mech_parts/fresnel_shard.png',
    obj_journal_page: 'assets/objects/coastal/sailcloth.png',
    obj_lantern_oil: 'assets/objects/crates/barrel_small.png',
    obj_music_box: 'assets/objects/collectibles/memory_flower.png',
    obj_rusty_key: 'assets/objects/collectibles/ornate_key.png',
    obj_silver_locket: 'assets/objects/collectibles/pocket_watch.png',

    // States & Mechanisms
    lantern_unlit: 'assets/objects/states/lantern_unlit.png',
    lantern_lit: 'assets/objects/states/lantern_lit.png',
    lantern_magic: 'assets/objects/states/lantern_magic.png',
    pedestal_dormant: 'assets/objects/states/pedestal_dormant.png',
    pedestal_cyan: 'assets/objects/states/pedestal_cyan.png',
    pedestal_gold: 'assets/objects/states/pedestal_gold.png',

    shrine_cyan: 'assets/objects/mechanisms/shrine_cyan.png',
    shrine_gold: 'assets/objects/mechanisms/shrine_gold.png',
    cage_locked: 'assets/objects/mechanisms/cage_locked.png',
    cage_unlocked: 'assets/objects/mechanisms/cage_unlocked.png',
    tripod_lantern: 'assets/objects/mechanisms/tripod_lantern.png',
    compass_seal: 'assets/objects/mechanisms/compass_seal.png',
    hand_switch: 'assets/objects/mechanisms/hand_switch.png',
    gear_emblem: 'assets/objects/mechanisms/gear_emblem.png',
    beacon_mechanism: 'assets/objects/mechanisms/gear_emblem.png',
    beacon_stone: 'assets/objects/mechanisms/shrine_cyan.png',

    // Doors
    door_plank: 'assets/objects/doors/door_plank.png',
    door_lighthouse: 'assets/objects/doors/door_lighthouse.png',
    door_stone_rune: 'assets/objects/doors/door_stone_rune.png',
    door_study: 'assets/objects/doors/door_study.png',
    door_clockwork: 'assets/objects/doors/door_clockwork.png',

    // Coastal & Crates
    prop_rowboat: 'assets/objects/coastal/rowboat.png',
    prop_anchor: 'assets/objects/coastal/anchor.png',
    prop_signpost: 'assets/objects/coastal/signpost.png',
    prop_wall_lantern: 'assets/objects/coastal/wall_lantern.png',
    prop_net: 'assets/objects/coastal/fishing_net.png',
    prop_rope: 'assets/objects/coastal/rope_coil.png',
    prop_rope_coil: 'assets/objects/coastal/rope_coil.png',
    prop_broken_chair: 'assets/objects/coastal/broken_chair.png',
    prop_chair: 'assets/objects/coastal/broken_chair.png',
    prop_bucket: 'assets/objects/coastal/wooden_bucket.png',
    prop_rock: 'assets/objects/coastal/mossy_rock.png',
    prop_sailcloth: 'assets/objects/coastal/sailcloth.png',
    prop_fishing_rod: 'assets/objects/coastal/fishing_rod.png',
    prop_wicker_basket: 'assets/objects/coastal/wicker_basket.png',
    prop_crate_small: 'assets/objects/crates/crate_small.png',
    prop_crate_large: 'assets/objects/crates/crate_large.png',
    prop_crate_broken: 'assets/objects/crates/crate_broken.png',
    prop_crate_open: 'assets/objects/crates/crate_open.png',
    prop_crate_roped: 'assets/objects/crates/crate_roped.png',
    prop_barrel_small: 'assets/objects/crates/barrel_small.png',
    prop_barrel_large: 'assets/objects/crates/barrel_large.png',
    prop_barrel_broken: 'assets/objects/crates/barrel_broken.png',
    prop_cart: 'assets/objects/crates/crate_roped.png',
    prop_wheelbarrow: 'assets/objects/crates/crate_open.png',

    // Ruins & Platforms
    ruin_ledge: 'assets/objects/ruins/ledge_short.png',
    ruin_bridge: 'assets/objects/ruins/bridge_slab.png',
    ruin_bridge_broken: 'assets/objects/ruins/bridge_broken.png',
    ruin_pillar: 'assets/objects/ruins/pillar_tall.png',
    ruin_pillar_broken: 'assets/objects/ruins/pillar_broken.png',
    prop_fallen_pillar: 'assets/objects/ruins/pillar_broken.png',
    ruin_pillar_base: 'assets/objects/ruins/pillar_base.png',
    ruin_arch: 'assets/objects/ruins/arch_ruin.png',
    ruin_rune_cube: 'assets/objects/ruins/rune_cube.png',
    ruin_steps: 'assets/objects/ruins/stone_steps.png',
    ruin_wall: 'assets/objects/ruins/stone_wall.png',

    // Mechanical Parts
    part_gear_large: 'assets/objects/mech_parts/gear_large.png',
    part_gear_small: 'assets/objects/mech_parts/gear_small.png',
    part_valve: 'assets/objects/mech_parts/valve_wheel.png',
    part_lever: 'assets/objects/mech_parts/ratchet_lever.png',
    part_crank: 'assets/objects/mech_parts/brass_crank.png',
    part_gauge: 'assets/objects/mech_parts/pressure_gauge.png',
    part_gear_broken: 'assets/objects/mech_parts/gear_broken.png',
    part_fresnel: 'assets/objects/mech_parts/fresnel_shard.png',
    part_crank_s: 'assets/objects/mech_parts/s_crank.png',
    part_pulley_hook: 'assets/objects/mech_parts/pulley_hook.png',

    // Particles / VFX overlays
    fx_rain_light: 'assets/vfx/fx_rain_light.png',
    fx_rain_heavy: 'assets/vfx/fx_rain_heavy.png',
    fx_gold_dust: 'assets/vfx/fx_gold_dust.png',
    fx_gold_swirl: 'assets/vfx/fx_gold_swirl.png',
    fx_cyan_sparkle: 'assets/vfx/fx_cyan_sparkle.png',
    fx_mist: 'assets/vfx/fx_mist.png',
    fx_lightning: 'assets/vfx/fx_lightning.png',
    fx_petals: 'assets/vfx/fx_petals.png',
    fx_splash: 'assets/vfx/fx_splash.png',
    fx_wave: 'assets/vfx/fx_wave.png'
  }
};
