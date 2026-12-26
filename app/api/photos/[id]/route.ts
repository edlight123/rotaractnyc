import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { adminAuth, adminDb } from '@/lib/firebase/admin';
import { getDrivePhotoInfo, isDrivePhotosConfigured, readDrivePhoto } from '@/lib/media/drivePhotos';

export const dynamic = 'force-dynamic';

const PUBLIC_FOLDERS = ['event-images', 'gallery', 'article-images', 'site-media', 'albums'];
const BOARD_ROLES = ['board', 'treasurer', 'president'];

/** Short enough that a photo removed from Drive is gone from the site within the hour. */
const PUBLIC_CACHE = 'public, max-age=300, s-maxage=3600';
const PRIVATE_CACHE = 'private, max-age=300';

const notFound = () =>
  NextResponse.json({ error: 'Photo not found' }, { status: 404, headers: { 'Cache-Control': 'no-store' } });

const getMember = async (uid: string) => (await adminDb.collection('members').doc(uid).get()).data();

/** Active members, plus anyone looking at their own photo (new members are not active yet). */
async function signedInViewerMaySee(owner: string): Promise<boolean> {
  const session = (await cookies()).get('rotaract_portal_session')?.value;
  if (!session) return false;
  try {
    const { uid } = await adminAuth.verifySessionCookie(session, true);
    const member = await getMember(uid);
    return !!member && (member.status === 'active' || uid === owner);
  } catch {
    return false;
  }
}

/** The board is listed on the public Leadership page, so their profile photos are public too. */
async function isBoardPhoto(folder: string, owner: string): Promise<boolean> {
  if (folder !== 'profile-photos' || !owner) return false;
  const member = await getMember(owner);
  return member?.status === 'active' && BOARD_ROLES.includes(member.role);
}

/** Serve a photo from the club's Drive photo folder, with the same access as storage.rules. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{20,80}$/.test(id) || !isDrivePhotosConfigured()) return notFound();
  try {
    const info = await getDrivePhotoInfo(id);
    if (!info) return notFound();
    const isPublic = PUBLIC_FOLDERS.includes(info.folder) || (await isBoardPhoto(info.folder, info.owner));
    // Same answer as a missing photo, so the link reveals nothing.
    if (!isPublic && !(await signedInViewerMaySee(info.owner))) return notFound();
    return new NextResponse(new Uint8Array(await readDrivePhoto(id)), {
      headers: {
        'Content-Type': info.type,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': isPublic ? PUBLIC_CACHE : PRIVATE_CACHE,
      },
    });
  } catch (error) {
    if (Number((error as { code?: number | string })?.code) === 404) return notFound();
    console.error('Drive photo read failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Photo unavailable' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
