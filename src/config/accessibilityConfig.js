/** Shared motion/effects predicates used by DOM UI and Phaser scenes. */
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function shouldReduceEffects(settings) {
  return Boolean(settings?.visualEffects === 'low' || prefersReducedMotion());
}

export function shouldShakeCamera(settings) {
  return Boolean(settings?.screenShake !== false) && !shouldReduceEffects(settings);
}
