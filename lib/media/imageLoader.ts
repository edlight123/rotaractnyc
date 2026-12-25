'use client';

import type { ImageLoaderProps } from 'next/image';
import { localMediaUrl } from './localMedia';

/** next/image loader: serves the source as is (no resizing), preferring a local copy. */
export default function imageLoader({ src }: ImageLoaderProps): string {
  return localMediaUrl(src);
}
