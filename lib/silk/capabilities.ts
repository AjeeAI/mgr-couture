const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/** Chrome and Edge report memory in GB (0.25 to 8). Other browsers leave it out. */
interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

/**
 * Whether the silk should move at all. Only clear cases are ruled out here:
 * the hero times its own frames and steps down on devices that cannot keep up.
 */
export function canSilkMove(): boolean {
  if (window.matchMedia(REDUCED_MOTION).matches) return false;
  return ((navigator as NavigatorWithMemory).deviceMemory ?? 8) > 2;
}

export function subscribeSilkMotion(onChange: () => void): () => void {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
