export interface SilkCapabilityThresholds {
  /** Minimum logical CPU cores required (> 4 cores; <= 4 triggers fallback). */
  minHardwareConcurrency: number;
  /** Minimum device RAM in GB required (> 4 GB when exposed; <= 4 triggers fallback). */
  minDeviceMemoryGb: number;
  /** Minimum viewport width in px for the silk to move. */
  minViewportWidthPx: number;
  /** Average frame duration (ms) above which runtime falls back to static hero. */
  maxAvgFrameTimeMs: number;
  /** Number of frames in the rolling frame-time evaluation window. */
  frameSampleWindow: number;
  /** Initial frames skipped to ignore mount/JIT warmup spikes. */
  warmupFramesToIgnore: number;
}

export const SILK_CAPABILITY_THRESHOLDS: SilkCapabilityThresholds = {
  minHardwareConcurrency: 5,
  minDeviceMemoryGb: 5,
  minViewportWidthPx: 768,
  maxAvgFrameTimeMs: 25,
  frameSampleWindow: 12,
  warmupFramesToIgnore: 3,
};

export type SilkFallbackReason =
  | "ssr"
  | "reduced-motion"
  | "low-cpu"
  | "low-memory"
  | "coarse-pointer"
  | "narrow-viewport"
  | "slow-frames";

export interface SilkCapabilityResult {
  supported: boolean;
  reason: SilkFallbackReason | null;
}

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

/**
 * Evaluates device, media-query, and viewport conditions to determine whether
 * the interactive 2D Verlet cloth simulation should run or fall back to static.
 */
export function checkSilkCapabilities(viewportWidth?: number): SilkCapabilityResult {
  if (typeof window === "undefined") {
    return { supported: false, reason: "ssr" };
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return { supported: false, reason: "reduced-motion" };
  }

  const nav = navigator as NavigatorWithMemory;

  if (
    typeof nav.hardwareConcurrency === "number" &&
    nav.hardwareConcurrency < SILK_CAPABILITY_THRESHOLDS.minHardwareConcurrency
  ) {
    return { supported: false, reason: "low-cpu" };
  }

  if (
    typeof nav.deviceMemory === "number" &&
    nav.deviceMemory < SILK_CAPABILITY_THRESHOLDS.minDeviceMemoryGb
  ) {
    return { supported: false, reason: "low-memory" };
  }

  if (window.matchMedia("(hover: none) and (pointer: coarse)").matches) {
    return { supported: false, reason: "coarse-pointer" };
  }

  const width = viewportWidth ?? window.innerWidth;
  if (width < SILK_CAPABILITY_THRESHOLDS.minViewportWidthPx) {
    return { supported: false, reason: "narrow-viewport" };
  }

  return { supported: true, reason: null };
}

/**
 * Subscribes to dynamic media query changes that affect Silk Hero eligibility.
 */
export function subscribeSilkCapabilityChanges(onChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarsePointerQuery = window.matchMedia("(hover: none) and (pointer: coarse)");

  reducedMotionQuery.addEventListener("change", onChange);
  coarsePointerQuery.addEventListener("change", onChange);

  return () => {
    reducedMotionQuery.removeEventListener("change", onChange);
    coarsePointerQuery.removeEventListener("change", onChange);
  };
}
