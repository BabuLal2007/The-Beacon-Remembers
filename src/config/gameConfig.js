export const GAME_CONFIG = {
  WIDTH: 1280,
  HEIGHT: 720,
  GRAVITY_Y: 1180,
  PLAYER_WALK_SPEED: 235,
  PLAYER_RUN_SPEED: 345,
  PLAYER_JUMP_VELOCITY: -585,
  INTERACT_RANGE: 116,
  LANTERN_SCAN_RADIUS: 245,
  LANTERN_MAX_CHARGE: 100,
  LANTERN_DRAIN_PER_SEC: 4.5,
  LANTERN_RECHARGE_PER_SEC: 14,
  VERSION: '1.0.0',
  STORAGE_KEY: 'beacon_remembers_save_v1',
  SETTINGS_KEY: 'beacon_remembers_settings_v1'
};

export const DEFAULT_SETTINGS = {
  masterVolume: 0.85,
  musicVolume: 0.72,
  ambientVolume: 0.75,
  sfxVolume: 0.85,
  dialogueVolume: 0.85,
  textSpeed: 'normal', // 'slow' | 'normal' | 'fast'
  subtitles: true,
  screenShake: true,
  visualEffects: 'high', // 'standard' | 'high'
  mobileControls: 'auto' // 'auto' | 'always' | 'off'
};
