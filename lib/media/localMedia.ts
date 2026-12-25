import files from './localMedia.json';

/**
 * Site-hosted copies of public photos that live in Firebase Storage.
 *
 * Storage stops serving every file when the Google Cloud billing account for
 * the project closes (this happened in December 2026: all photos returned
 * 402/403). Photos already shown on public pages are therefore also kept in
 * public/media under the same path, and used in place of the Storage URL.
 *
 * Anything without a local copy, such as new uploads, keeps its original URL.
 * This runs at render time only: Firestore still holds the Storage URLs.
 *
 * The repo is public, so never add members-only photos to public/media.
 */
const LOCAL = new Set<string>(files);

const STORAGE_URL =
  /^https:\/\/(?:storage\.googleapis\.com\/rotaractnyc-ac453\.[^/]+\/|firebasestorage\.googleapis\.com\/v0\/b\/rotaractnyc-ac453\.[^/]+\/o\/)([^?#]+)/;

export function localMediaUrl(src: string): string;
export function localMediaUrl(src: string | undefined): string | undefined;
export function localMediaUrl(src: string | undefined): string | undefined {
  const match = src?.match(STORAGE_URL);
  if (!match) return src;
  let path: string;
  try {
    path = decodeURIComponent(match[1]);
  } catch {
    return src;
  }
  return LOCAL.has(path) ? `/media/${path.split('/').map(encodeURIComponent).join('/')}` : src;
}
