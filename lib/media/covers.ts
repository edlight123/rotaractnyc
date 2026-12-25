/**
 * Cover photos swapped for a better one from the same kind of day. The original
 * stays in the gallery; it just isn't the picture we lead with.
 */
const SWAPS: Array<[match: string, cover: string]> = [
  // Raw chicken on a prep counter
  ['food-pantry/00000121-PHOTO-2024-11-17-06-37-23', '/media/albums/rotary-day-of-service/photo_0002.jpg'],
];

export function coverImage(src: string): string;
export function coverImage(src: string | undefined): string | undefined;
export function coverImage(src: string | undefined): string | undefined {
  if (!src) return src;
  let path = src;
  try {
    path = decodeURIComponent(src);
  } catch {
    // Malformed escape: compare the raw string.
  }
  return SWAPS.find(([match]) => path.includes(match))?.[1] ?? src;
}
