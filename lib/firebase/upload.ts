import { ref, uploadBytesResumable, getDownloadURL, type StorageReference } from 'firebase/storage';
import { storage as getStorage } from '@/lib/firebase/client';

export type UploadPath = 'profile-photos' | 'post-attachments' | 'documents' | 'event-images' | 'gallery' | 'article-images' | 'site-media' | 'albums';

interface UploadResult {
  url: string;
  path: string;
}

/** Longest side, in pixels. The site shows photos as uploaded, so this also keeps pages fast. */
const MAX_SIDE = 2400;
const KEEP_AS_IS_BYTES = 1.5 * 1024 * 1024;
const WEB_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

/** Shrink large photos, and turn formats browsers can't all show into JPEG. */
async function preparePhoto(file: File): Promise<File> {
  if (file.type === 'image/gif') return file;
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    if (WEB_TYPES.includes(file.type)) return file;
    throw new Error("This photo format isn't supported here. Save it as a JPEG and try again.");
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= KEEP_AS_IS_BYTES && WEB_TYPES.includes(file.type)) {
    bitmap.close();
    return file;
  }
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return file;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.86));
  if (!blob) return file;
  return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.jpg`, { type: 'image/jpeg' });
}

/** Save a photo in the club's Drive. Returns null when Drive isn't set up. */
async function uploadPhotoToDrive(
  file: File,
  folder: UploadPath,
  subPath?: string,
  onProgress?: (pct: number) => void,
): Promise<UploadResult | null> {
  onProgress?.(10);
  const photo = await preparePhoto(file);
  onProgress?.(35);
  const body = new FormData();
  body.set('file', photo);
  body.set('folder', folder);
  if (subPath) body.set('subPath', subPath);
  const res = await fetch('/api/portal/upload/photo', { method: 'POST', body });
  const data = await res.json().catch(() => ({}));
  if (res.status === 503 && data.code === 'not-configured') return null;
  if (!res.ok) throw new Error(data.error || 'The photo could not be saved. Please try again.');
  onProgress?.(100);
  return { url: data.url, path: data.path };
}

/**
 * Upload a file. Photos go to the club's Drive; everything else, and photos
 * when Drive isn't set up, go to Firebase Storage.
 *
 * @param file      The File to upload
 * @param folder    The storage path prefix
 * @param subPath   Optional subfolder (e.g. userId or eventId)
 * @param onProgress  Callback with percentage 0-100
 */
export async function uploadFile(
  file: File,
  folder: UploadPath,
  subPath?: string,
  onProgress?: (pct: number) => void,
): Promise<UploadResult> {
  if (file.type.startsWith('image/') && folder !== 'documents') {
    const saved = await uploadPhotoToDrive(file, folder, subPath, onProgress);
    if (saved) return saved;
  }

  const timestamp = Date.now();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = subPath
    ? `${folder}/${subPath}/${timestamp}_${safeName}`
    : `${folder}/${timestamp}_${safeName}`;

  const storageRef = ref(getStorage(), storagePath);
  const task = uploadBytesResumable(storageRef, file, {
    contentType: file.type,
  });

  return new Promise((resolve, reject) => {
    task.on(
      'state_changed',
      (snap) => {
        const pct = Math.round((snap.bytesTransferred / snap.totalBytes) * 100);
        onProgress?.(pct);
      },
      (err) => reject(err),
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        resolve({ url, path: storagePath });
      },
    );
  });
}

/** Validate file before upload */
export function validateFile(
  file: File,
  opts: { maxSizeMB?: number; allowedTypes?: string[] } = {},
): string | null {
  const { maxSizeMB = 10, allowedTypes } = opts;
  if (file.size > maxSizeMB * 1024 * 1024) {
    return `File too large. Max ${maxSizeMB}MB.`;
  }
  if (allowedTypes && !allowedTypes.some((t) => file.type.startsWith(t))) {
    return `Invalid file type. Allowed: ${allowedTypes.join(', ')}`;
  }
  return null;
}
