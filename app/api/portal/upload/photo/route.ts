import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { adminAuth, adminDb } from '@/lib/firebase/admin';
import { rateLimit, getRateLimitKey, rateLimitResponse } from '@/lib/rateLimit';
import { cleanPhoto, isDrivePhotosConfigured, saveDrivePhoto, sniffPhotoType } from '@/lib/media/drivePhotos';
import { SITE } from '@/lib/constants';

export const dynamic = 'force-dynamic';

/** Vercel rejects request bodies over 4.5 MB; the browser shrinks photos before sending. */
const MAX_BYTES = 4 * 1024 * 1024;
const BOARD_FOLDERS = ['event-images', 'gallery', 'article-images', 'site-media', 'albums'];
const BOARD_ROLES = ['board', 'treasurer', 'president'];

/** Same access as storage.rules: board for site photos, members for posts, owner or board for profiles. */
function mayUpload(folder: string, owner: string, uid: string, member: { role?: string; status?: string }): boolean {
  const active = member.status === 'active';
  const board = active && BOARD_ROLES.includes(member.role ?? '');
  if (BOARD_FOLDERS.includes(folder)) return board;
  if (folder === 'post-attachments') return active;
  // New members add their own photo while onboarding, before they are active.
  if (folder === 'profile-photos') return board || owner === uid;
  return false;
}

export async function POST(req: NextRequest) {
  const limit = await rateLimit(getRateLimitKey(req, 'photo-upload'), { max: 60, windowSec: 60 });
  if (!limit.allowed) return rateLimitResponse(limit.resetAt);

  let uid: string;
  try {
    const session = (await cookies()).get('rotaract_portal_session')?.value;
    if (!session) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
    ({ uid } = await adminAuth.verifySessionCookie(session, true));
  } catch {
    return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
  }

  if (!isDrivePhotosConfigured()) {
    return NextResponse.json({ error: 'Drive photos are not set up.', code: 'not-configured' }, { status: 503 });
  }

  try {
    const form = await req.formData();
    const file = form.get('file');
    const folder = String(form.get('folder') ?? '');
    const owner = String(form.get('subPath') ?? '');

    const member = (await adminDb.collection('members').doc(uid).get()).data();
    if (!member || !mayUpload(folder, owner, uid, member)) {
      return NextResponse.json({ error: 'You do not have access to add this photo.' }, { status: 403 });
    }
    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'Choose a photo to upload.' }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'This photo is too large. Try one under 4 MB.' }, { status: 413 });
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    const type = sniffPhotoType(bytes);
    if (!type) {
      return NextResponse.json({ error: 'Use a JPEG, PNG, WebP or GIF photo.' }, { status: 400 });
    }

    let clean: Buffer;
    try {
      clean = await cleanPhoto(bytes, type);
    } catch {
      return NextResponse.json({ error: 'This photo could not be read. Try another one.' }, { status: 400 });
    }

    if (clean.length > MAX_BYTES) {
      return NextResponse.json({ error: 'This photo is too large. Save it as a JPEG and try again.' }, { status: 413 });
    }

    const safe = (file.name || 'photo').replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80);
    const id = await saveDrivePhoto(`${folder}_${Date.now()}_${safe}`, type, clean, {
      folder,
      owner: folder === 'profile-photos' ? owner || uid : uid,
    });
    // Absolute, because the same link is used in emails and link previews.
    return NextResponse.json({ url: `${SITE.url.replace(/\/$/, '')}/api/photos/${id}`, path: `drive:${id}` });
  } catch (error) {
    console.error('Drive photo upload failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'The photo could not be saved. Please try again.' }, { status: 502 });
  }
}
