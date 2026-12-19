/**
 * The photo a card was showing when it was clicked. The garment page shows it
 * at once, so the photo can grow into place while the larger one downloads.
 */
const photos = new Map<string, string>();

export function handOffPhoto(itemId: string, link: HTMLElement) {
  const src = link.querySelector("img")?.currentSrc;
  if (src) photos.set(itemId, src);
}

export const handedOffPhoto = (itemId: string) => photos.get(itemId);
