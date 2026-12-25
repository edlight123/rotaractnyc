'use client';

import { useEffect, useRef, useState } from 'react';
import Image, { type ImageProps } from 'next/image';

/**
 * next/image that renders `fallback` when the file can't be loaded, instead of
 * the browser's broken-image icon.
 */
export default function SafeImage({ fallback = null, ...props }: ImageProps & { fallback?: React.ReactNode }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // An image can fail before hydration attaches onError, so check once on mount.
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0 && img.currentSrc) setFailed(true);
  }, []);

  if (failed) return <>{fallback}</>;
  return <Image {...props} ref={ref} alt={props.alt} onError={() => setFailed(true)} />;
}
