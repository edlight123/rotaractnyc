import { google, type drive_v3 } from 'googleapis';
import { Readable } from 'stream';
import sharp from 'sharp';

/**
 * Photo storage in the club's shared Drive.
 *
 * Firebase Storage stops working whenever the project's Google Cloud billing
 * account is closed. Drive does not depend on billing, so new photos are saved
 * in one Drive folder and served by /api/photos/[id].
 *
 * The folder stays private. The website's own service account needs the
 * Contributor role on it. The ID below is not a secret: it opens nothing
 * without that access.
 */
// Marketing & Communications / Photos & Videos / Website Uploads
const DEFAULT_FOLDER_ID = '11OI1xe-sLOKgDnt1VnKFVFwysWj_dHrV';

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

/**
 * Re-encode a photo before it is stored. This drops hidden details such as the
 * GPS location phones add, and keeps the picture the right way up.
 */
export async function cleanPhoto(bytes: Buffer, type: PhotoType): Promise<Buffer> {
  // A small file can unpack to an enormous image, so cap pixels (all frames together) and time.
  const limits = { limitInputPixels: 50_000_000 };
  if (type === 'image/gif') {
    return sharp(bytes, { ...limits, animated: true }).timeout({ seconds: 15 }).gif().toBuffer();
  }
  const image = sharp(bytes, limits)
    .timeout({ seconds: 15 })
    .rotate()
    .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true });
  if (type === 'image/png') return image.png().toBuffer();
  if (type === 'image/webp') return image.webp({ quality: 88 }).toBuffer();
  return image.jpeg({ quality: 88 }).toBuffer();
}

/** `folder` and `owner` are kept with the file and decide who may see it. */
export async function saveDrivePhoto(
  name: string,
  type: PhotoType,
  bytes: Buffer,
  access: { folder: string; owner: string },
): Promise<string> {
  const res = await drive().files.create({
    supportsAllDrives: true,
    requestBody: { name, parents: [drivePhotosFolderId()], appProperties: access },
    media: { mimeType: type, body: Readable.from(bytes) },
    fields: 'id',
  });
  if (!res.data.id) throw new Error('Drive did not return a file ID.');
  return res.data.id;
}

export interface DrivePhotoInfo {
  type: PhotoType;
  folder: string;
  owner: string;
}

/** Returns null unless the file is a photo sitting directly in the photo folder. */
export async function getDrivePhotoInfo(id: string): Promise<DrivePhotoInfo | null> {
  const { data } = await drive().files.get({
    fileId: id,
    supportsAllDrives: true,
    fields: 'mimeType,parents,trashed,appProperties',
  });
  // The service account can read other club folders, so this check is what
  // stops the public route from serving anything else.
  if (data.trashed || !data.parents?.includes(drivePhotosFolderId())) return null;
  if (!PHOTO_TYPES.includes(data.mimeType as PhotoType)) return null;
  return {
    type: data.mimeType as PhotoType,
    folder: data.appProperties?.folder ?? '',
    owner: data.appProperties?.owner ?? '',
  };
}

export async function readDrivePhoto(id: string): Promise<Buffer> {
  const res = await drive().files.get(
    { fileId: id, alt: 'media', supportsAllDrives: true },
    { responseType: 'arraybuffer' },
  );
  return Buffer.from(res.data as unknown as ArrayBuffer);
}
