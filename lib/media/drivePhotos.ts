import { google, type drive_v3 } from 'googleapis';
import { Readable } from 'stream';

/**
 * Photo storage in the club's shared Drive.
 *
 * Firebase Storage stops working whenever the project's Google Cloud billing
 * account is closed. Drive does not depend on billing, so new photos are saved
 * in one Drive folder and served by /api/photos/[id].
 *
 * The folder stays private. The website's own service account needs the
 * Contributor role on it. The ID below is not a secret: it opens nothing
 * without that access. Leave it empty to keep using Firebase Storage.
 */
const DEFAULT_FOLDER_ID = '';

export function drivePhotosFolderId(): string {
  return process.env.DRIVE_PHOTOS_FOLDER_ID?.trim() || DEFAULT_FOLDER_ID;
}

export function isDrivePhotosConfigured(): boolean {
  return !!(drivePhotosFolderId() && serviceAccountRaw());
}

export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const;
export type PhotoType = (typeof PHOTO_TYPES)[number];

/** Read the real type from the file's first bytes; the browser's label can be wrong. SVG is excluded on purpose. */
export function sniffPhotoType(b: Buffer): PhotoType | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  if (/^GIF8[79]a$/.test(b.toString('latin1', 0, 6))) return 'image/gif';
  return null;
}

function serviceAccountRaw(): string | undefined {
  return process.env.FIREBASE_SERVICE_ACCOUNT_KEY || process.env.FIREBASE_SERVICE_ACCOUNT;
}

let client: drive_v3.Drive | null = null;

function drive(): drive_v3.Drive {
  if (client) return client;
  const raw = serviceAccountRaw();
  if (!raw) throw new Error('No service account configured for Drive photos.');
  let key: { client_email: string; private_key: string };
  try {
    key = JSON.parse(raw);
  } catch {
    key = JSON.parse(raw.replace(/\n/g, '\\n'));
  }
  const auth = new google.auth.JWT({
    email: key.client_email,
    key: key.private_key,
    scopes: ['https://www.googleapis.com/auth/drive'],
  });
  client = google.drive({ version: 'v3', auth });
  return client;
}

export async function saveDrivePhoto(name: string, type: PhotoType, bytes: Buffer): Promise<string> {
  const res = await drive().files.create({
    supportsAllDrives: true,
    requestBody: { name, parents: [drivePhotosFolderId()] },
    media: { mimeType: type, body: Readable.from(bytes) },
    fields: 'id',
  });
  if (!res.data.id) throw new Error('Drive did not return a file ID.');
  return res.data.id;
}

/** Returns null unless the file is a photo sitting directly in the photo folder. */
export async function readDrivePhoto(id: string): Promise<{ type: PhotoType; bytes: Buffer } | null> {
  const { data: meta } = await drive().files.get({
    fileId: id,
    supportsAllDrives: true,
    fields: 'mimeType,parents,trashed',
  });
  // The service account can read other club folders, so this check is what
  // stops the public route from serving anything else.
  if (meta.trashed || !meta.parents?.includes(drivePhotosFolderId())) return null;
  if (!PHOTO_TYPES.includes(meta.mimeType as PhotoType)) return null;
  const res = await drive().files.get(
    { fileId: id, alt: 'media', supportsAllDrives: true },
    { responseType: 'arraybuffer' },
  );
  return { type: meta.mimeType as PhotoType, bytes: Buffer.from(res.data as unknown as ArrayBuffer) };
}
