import { NextResponse } from 'next/server';
import { isDrivePhotosConfigured, readDrivePhoto } from '@/lib/media/drivePhotos';

export const dynamic = 'force-dynamic';

const notFound = () =>
  NextResponse.json({ error: 'Photo not found' }, { status: 404, headers: { 'Cache-Control': 'public, max-age=60' } });

/** Serve a photo from the club's Drive photo folder. Each photo has its own ID, so it can be cached for good. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{20,80}$/.test(id) || !isDrivePhotosConfigured()) return notFound();
  try {
    const photo = await readDrivePhoto(id);
    if (!photo) return notFound();
    return new NextResponse(new Uint8Array(photo.bytes), {
      headers: {
        'Content-Type': photo.type,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
      },
    });
  } catch (error) {
    const status = (error as { code?: number | string })?.code;
    if (Number(status) === 404) return notFound();
    console.error('Drive photo read failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Photo unavailable' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
