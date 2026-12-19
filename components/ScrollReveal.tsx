"use client";

import { useEffect } from "react";

// Going back should look as it was left, not play everything again
let wentBackAt = -Infinity;
if (typeof window !== "undefined") window.addEventListener("popstate", () => { wentBackAt = performance.now(); });

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const STAGGER_MS = 110;

const RISE: Keyframe[] = [{ opacity: 0, transform: "translateY(32px)" }, { opacity: 1, transform: "none" }];
const UNVEIL: Keyframe[] = [
  { opacity: 1, clipPath: "inset(0 0 100% 0)" },
  { opacity: 1, clipPath: "inset(0 0 0% 0)" },
];

/**
 * Eases in anything marked `data-reveal` the first time it is scrolled to;
 * `data-reveal="image"` is unveiled from top to bottom instead. Only content
 * still below the screen is ever hidden, and only once this has loaded, so the
 * page is complete without JavaScript and nothing on screen flickers.
 */
export default function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (performance.now() - wentBackAt < 2000) return;

    const waiting = [...document.querySelectorAll<HTMLElement>("[data-reveal]")].filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight
    );

    const observer = new IntersectionObserver(
      (entries) => {
        // Things that arrive together follow one another
        entries.filter((entry) => entry.isIntersecting).forEach(({ target }, i) => {
          const el = target as HTMLElement;
          const image = el.dataset.reveal === "image";
          observer.unobserve(el);
          el.style.opacity = "";
          el.animate(image ? UNVEIL : RISE, {
            duration: image ? 1300 : 900,
            delay: Math.min(i, 5) * STAGGER_MS,
            easing: EASE,
            fill: "backwards",
          });
        });
      },
      { rootMargin: "0px 0px -8% 0px" }
    );

    for (const el of waiting) {
      el.style.opacity = "0";
      observer.observe(el);
    }
    return () => {
      observer.disconnect();
      for (const el of waiting) el.style.opacity = "";
    };
  }, []);

  return null;
}
