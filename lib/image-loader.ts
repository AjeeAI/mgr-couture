"use client";

/**
 * Global next/image loader (wired up in next.config.ts).
 * Cloudinary resizes and re-encodes (AVIF/WebP) at the edge, so originals of
 * 1-6 MB are never sent to visitors. Any other host is passed through as is.
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  const marker = "/image/upload/";
  if (!src.startsWith("https://res.cloudinary.com/") || !src.includes(marker)) return src;
  const transform = `f_auto,q_${quality || "auto"},c_limit,w_${width}`;
  return src.replace(marker, `${marker}${transform}/`);
}
