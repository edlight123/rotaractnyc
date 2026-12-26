'use client';

import { useEffect, useState } from 'react';
import { boardPortrait } from '@/lib/media/boardPortraits';
import { localMediaUrl } from '@/lib/media/localMedia';

/**
 * The best photo we can actually show for a member: their own, then the club's
 * headshot. `src` is undefined when neither loads, so the caller can draw
 * initials instead of a broken picture. Spread `imgProps` on the <img>.
 */
export function useMemberPhoto(name: string | undefined, photoURL: string | undefined) {
  const { src: first, backup } = boardPortrait({ name: name ?? '', photoURL });
  const candidates = [first, backup].map((s) => localMediaUrl(s)).filter((s): s is string => !!s);
  const [failed, setFailed] = useState<string[]>([]);
  useEffect(() => setFailed([]), [first, backup]);

  const src = candidates.find((c) => !failed.includes(c));
  const markFailed = () => src && setFailed((f) => (f.includes(src) ? f : [...f, src]));

  return {
    src,
    imgProps: {
      src,
      onError: markFailed,
      // Also catches an image that failed before React attached onError.
      ref: (img: HTMLImageElement | null) => {
        if (img?.complete && img.naturalWidth === 0) markFailed();
      },
    },
  };
}
