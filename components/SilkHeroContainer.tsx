"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { canSilkMove, subscribeSilkMotion } from "@/lib/silk/capabilities";
import { createSilkDrape } from "@/lib/silk/silkDrape";

// Average frame time over this many frames decides whether the device can keep up
const SAMPLE_FRAMES = 24;
const WARM_UP_FRAMES = 5;
const SLOW_FRAME_MS = 30;
// Folds are soft, so a screen can draw fewer pixels than it has. Touch devices
// have the smaller graphics chips and a battery to mind.
const MAX_PIXELS = 1_600_000;
const MAX_PIXELS_TOUCH = 700_000;
const MIN_DETAIL = 0.4;

// The breeze: a gust now and then, never while someone is playing with the cloth,
// and none once the page has been left alone for a while
const FIRST_GUST_MS = 900;
const GUST_EVERY_MS = [10_000, 15_000];
const CALM_AFTER_TOUCH_MS = 5_000;
const BREEZE_LASTS_MS = 60_000;

type Point = { x: number; y: number };

/** Homepage hero: a full width of silk that answers to a cursor, pen or finger. */
export default function SilkHeroContainer({ children }: { children: React.ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Reduced-motion users and very weak devices get the same silk, held still.
  const canMove = useSyncExternalStore(subscribeSilkMotion, canSilkMove, () => false);
  // Phones may take the graphics context away in the background; this redraws when it returns
  const [restores, setRestores] = useState(0);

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
    let detail = 1;
    let breezeTimer = 0;
    let touchedAt = -Infinity;
    let breezeUntil = performance.now() + BREEZE_LASTS_MS;
    let pointer: Point | null = null;
    const fingers = new Map<number, Point>();
    const maxPixels = window.matchMedia("(pointer: coarse)").matches ? MAX_PIXELS_TOUCH : MAX_PIXELS;

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const scale = detail * Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(maxPixels / Math.max(1, width * height)));
      silk.resize(Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)));
      silk.frame(0);
    };

    const tick = (now: number) => {
      const delta = Math.max(0, now - last);
      last = now;
      if (delta < 250 && ++samples > WARM_UP_FRAMES) sampleTotal += delta; // skip start-up frames and tab switches
      if (samples >= SAMPLE_FRAMES) {
        // Too slow: draw less detail first, and hold still only if that is not enough
        if (sampleTotal / (samples - WARM_UP_FRAMES) > SLOW_FRAME_MS) {
          if (detail > MIN_DETAIL) {
            detail = Math.max(MIN_DETAIL, detail * 0.65);
            resize();
          } else moving = false;
        }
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

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();
    canvas.style.opacity = "1";
    canvas.style.visibility = "";

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      wake();
    });
    visibilityObserver.observe(section);

    const breeze = () => {
      const now = performance.now();
      if (!moving || now > breezeUntil) {
        breezeTimer = 0;
        return;
      }
      const calm = touchedAt + CALM_AFTER_TOUCH_MS - now;
      if (calm > 0) {
        breezeTimer = window.setTimeout(breeze, calm);
        return;
      }
      if (onScreen && !document.hidden) {
        silk.gust(0.7 + Math.random() * 0.3);
        silk.stir(0.5);
        wake();
      }
      const [min, max] = GUST_EVERY_MS;
      breezeTimer = window.setTimeout(breeze, min + Math.random() * (max - min));
    };
    const touched = () => {
      touchedAt = performance.now();
      breezeUntil = touchedAt + BREEZE_LASTS_MS;
      if (!breezeTimer) breezeTimer = window.setTimeout(breeze, GUST_EVERY_MS[0]);
    };

    // Draws something across the cloth, in screen coordinates
    const drag = (from: Point, to: Point) => {
      const rect = canvas.getBoundingClientRect();
      const distance = Math.hypot(to.x - from.x, to.y - from.y);
      if (!distance) return;
      touched();
      silk.stir(distance * 0.0015);
      // Fill in between events so a fast sweep leaves one smooth trail
      const steps = Math.min(8, Math.ceil(distance / 24));
      for (let i = 1; i <= steps; i++) {
        const x = from.x + ((to.x - from.x) * i) / steps;
        const y = from.y + ((to.y - from.y) * i) / steps;
        silk.brush((x - rect.left) / rect.width, (y - rect.top) / rect.height, (Math.min(distance, 60) * 0.0016) / steps);
      }
      wake();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return; // fingers are followed below
      // The header floats over the silk, so moves across it count too
      if (!(e.target instanceof Element && e.target.closest("[data-silk], header"))) {
        pointer = null;
        return;
      }
      const next = { x: e.clientX, y: e.clientY };
      if (pointer) drag(pointer, next);
      pointer = next;
    };
    const onLeave = () => {
      pointer = null;
    };

    // Touch events, unlike pointer events, keep coming while the page scrolls.
    // They are only listened to, never blocked, so scrolling, zooming and taps work as usual.
    const onTouchStart = (e: TouchEvent) => {
      touched();
      const rect = canvas.getBoundingClientRect();
      for (const { identifier, clientX, clientY } of e.changedTouches) {
        fingers.set(identifier, { x: clientX, y: clientY });
        silk.brush((clientX - rect.left) / rect.width, (clientY - rect.top) / rect.height, 0.07);
      }
      silk.stir(0.15);
      wake();
    };
    const onTouchMove = (e: TouchEvent) => {
      for (const { identifier, clientX, clientY } of e.changedTouches) {
        const from = fingers.get(identifier);
        const to = { x: clientX, y: clientY };
        if (from) drag(from, to);
        fingers.set(identifier, to);
      }
    };
    const onTouchEnd = (e: TouchEvent) => {
      for (const { identifier } of e.changedTouches) fingers.delete(identifier);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault(); // asks the browser to give the context back
      moving = false;
      canvas.style.visibility = "hidden";
    };
    const onContextRestored = () => setRestores((n) => n + 1);

    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);
    if (canMove) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      section.addEventListener("touchstart", onTouchStart, { passive: true });
      section.addEventListener("touchmove", onTouchMove, { passive: true });
      section.addEventListener("touchend", onTouchEnd);
      section.addEventListener("touchcancel", onTouchEnd);
      silk.stir(1); // settles into place on arrival
      breezeTimer = window.setTimeout(breeze, FIRST_GUST_MS);
      wake();
    }

    return () => {
      moving = false;
      cancelAnimationFrame(frameId);
      clearTimeout(breezeTimer);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      section.removeEventListener("touchstart", onTouchStart);
      section.removeEventListener("touchmove", onTouchMove);
      section.removeEventListener("touchend", onTouchEnd);
      section.removeEventListener("touchcancel", onTouchEnd);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      silk.dispose();
    };
  }, [canMove, restores]);

  return (
    <section
      ref={sectionRef}
      data-silk={canMove ? "moving" : "still"}
      // Sideways swipes belong to the silk; otherwise some browsers take them as "go back"
      className="relative min-h-svh flex items-center overflow-hidden bg-mgr-background touch-pan-y touch-pinch-zoom"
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
