"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { checkSilkCapabilities, subscribeSilkCapabilityChanges } from "@/lib/silk/capabilities";
import { createSilkDrape } from "@/lib/silk/silkDrape";

// Average frame time over this many frames decides whether the device can keep up
const SAMPLE_FRAMES = 40;
const SLOW_FRAME_MS = 32;
// Folds are soft, so very large screens can draw fewer pixels than they have
const MAX_PIXELS = 1_600_000;

function subscribe(callback: () => void): () => void {
  const unsubscribe = subscribeSilkCapabilityChanges(callback);
  window.addEventListener("resize", callback, { passive: true });
  return () => {
    unsubscribe();
    window.removeEventListener("resize", callback);
  };
}

/** Homepage hero: a full width of silk that answers to the cursor. */
export default function SilkHeroContainer({ children }: { children: React.ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Phones, weaker computers and reduced-motion users get the same silk, held still.
  const canMove = useSyncExternalStore(
    subscribe,
    () => checkSilkCapabilities(window.innerWidth).supported,
    () => false
  );

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const silk = createSilkDrape(canvas);
    if (!silk) return; // no WebGL2: the navy background stands on its own

    let frameId = 0;
    let last = 0;
    let onScreen = true;
    let moving = canMove;
    let samples = 0;
    let sampleTotal = 0;
    let pointer: { x: number; y: number } | null = null;

    const tick = (now: number) => {
      const delta = Math.max(0, now - last);
      last = now;
      if (delta < 250 && ++samples > 5) sampleTotal += delta; // skip start-up frames and tab switches
      if (samples >= SAMPLE_FRAMES) {
        if (sampleTotal / (samples - 5) > SLOW_FRAME_MS) moving = false;
        samples = sampleTotal = 0;
      }
      const alive = silk.frame(Math.min(delta, 50));
      frameId = alive && moving && onScreen ? requestAnimationFrame(tick) : 0;
    };

    // Runs only while the cloth is moving and visible, so an idle page costs nothing
    const wake = () => {
      if (frameId || !moving || !onScreen) return;
      last = performance.now();
      frameId = requestAnimationFrame(tick);
    };

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(MAX_PIXELS / Math.max(1, width * height)));
      silk.resize(Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)));
      silk.frame(0);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();
    canvas.style.opacity = "1";

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      wake();
    });
    visibilityObserver.observe(section);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      // The header floats over the silk, so moves across it count too
      if (!(e.target instanceof Element && e.target.closest("[data-silk], header"))) {
        pointer = null;
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const next = { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height };
      if (pointer) {
        const distance = Math.hypot((next.x - pointer.x) * rect.width, (next.y - pointer.y) * rect.height);
        silk.stir(distance * 0.0015);
        // Fill in between events so a fast sweep leaves one smooth trail
        const steps = Math.min(8, Math.ceil(distance / 24));
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          silk.brush(pointer.x + (next.x - pointer.x) * t, pointer.y + (next.y - pointer.y) * t, Math.min(distance, 60) * 0.0016 / steps);
        }
        wake();
      }
      pointer = next;
    };
    const onLeave = () => {
      pointer = null;
    };
    const onContextLost = () => {
      moving = false;
      canvas.style.visibility = "hidden";
    };

    canvas.addEventListener("webglcontextlost", onContextLost);
    if (canMove) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      silk.stir(1); // settles into place on arrival
      wake();
    }

    return () => {
      moving = false;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      silk.dispose();
    };
  }, [canMove]);

  return (
    <section
      ref={sectionRef}
      data-silk={canMove ? "moving" : "still"}
      className="relative min-h-svh flex items-center overflow-hidden bg-mgr-background"
    >
      <div className="absolute inset-0 z-0 pointer-events-none">
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700" />
        {/* Quiets the cloth behind the text */}
        <div className="absolute inset-0 bg-mgr-background/55 lg:bg-transparent lg:bg-gradient-to-r lg:from-mgr-background/80 lg:via-mgr-background/40 lg:to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-mgr-surface to-transparent" />
      </div>

      {children}
    </section>
  );
}
