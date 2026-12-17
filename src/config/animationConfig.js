/**
 * Pixel-measured foot gaps from the normalized Apprentice animation sheets.
 * A gap is the distance from the last opaque pixel of the frame to the bottom
 * of the 256px cell. The player controller uses it to keep the rendered feet
 * exactly on the same line as the physics body's lower edge.
 */
export const APPRENTICE_FOOT_GAPS = {
  apprentice_idle: [10, 10, 10, 10, 10, 10, 10, 10],
  apprentice_walk: [17, 17, 15, 17, 16, 15, 15, 16],
  apprentice_run: [15, 16, 21, 16, 18, 20, 18, 15],
  apprentice_jump: [10, 13, 14, 13, 14, 45, 18, 10, 16, 11, 12, 10],
  apprentice_actions: [12, 12, 13, 15, 14, 14, 16, 13],
  apprentice_lantern: [10, 10, 10, 10, 10, 10, 10, 10, 10, 10]
};

export const APPRENTICE_FRAME_SIZE = 256;
export const APPRENTICE_BODY_WIDTH = 64;
export const APPRENTICE_BODY_HEIGHT = 178;
export const DEFAULT_FOOT_GAP = 16;

export function footGapFor(textureKey, frameIndex) {
  const gaps = APPRENTICE_FOOT_GAPS[textureKey];
  if (!gaps || !Number.isFinite(frameIndex)) return DEFAULT_FOOT_GAP;
  return gaps[Math.max(0, Math.min(gaps.length - 1, frameIndex))] ?? DEFAULT_FOOT_GAP;
}

export function originYFor(textureKey, frameIndex) {
  return (APPRENTICE_FRAME_SIZE - footGapFor(textureKey, frameIndex)) / APPRENTICE_FRAME_SIZE;
}

export function bodyOffsetYFor(textureKey, frameIndex) {
  return originYFor(textureKey, frameIndex) * APPRENTICE_FRAME_SIZE - APPRENTICE_BODY_HEIGHT;
}
