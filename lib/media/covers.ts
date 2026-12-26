/** Cover photos shown as a tighter crop. The original stays in the gallery. */
const SWAPS: Array<[match: string, cover: string]> = [
  // Two members cooking for the Neighborhood Supper, cropped above the food on the counter
  ['food-pantry/00000121-PHOTO-2024-11-17-06-37-23', '/media/event-images/neighborhood-supper/cooking.jpg'],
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

/** Where to anchor a cover in a narrow frame, so people aren't cropped out. */
export function coverPosition(src: string | undefined): string | undefined {
  return coverImage(src)?.endsWith('/neighborhood-supper/cooking.jpg') ? '100% 50%' : undefined;
}
