import fs from 'fs';
import path from 'path';
import files from '@/lib/media/localMedia.json';
import { localMediaUrl } from '@/lib/media/localMedia';

const GCS = 'https://storage.googleapis.com/rotaractnyc-ac453.firebasestorage.app/';
const FB = 'https://firebasestorage.googleapis.com/v0/b/rotaractnyc-ac453.firebasestorage.app/o/';

describe('localMediaUrl', () => {
  it('uses the local copy for a storage.googleapis.com URL', () => {
    expect(localMediaUrl(`${GCS}albums/gala-2026/photo_0001.jpg`)).toBe('/media/albums/gala-2026/photo_0001.jpg');
  });

  it('uses the local copy for an encoded download URL with a token', () => {
    const p = 'event-images/fundraiser-gala-30th-year-celebration/1777842599321_DSC01164_1_45.jpg';
    expect(localMediaUrl(`${FB}${encodeURIComponent(p)}?alt=media&token=abc`)).toBe(`/media/${p}`);
  });

  it('leaves everything without a local copy unchanged', () => {
    for (const src of [
      `${GCS}albums/some-new-album/photo_0001.jpg`,
      'https://storage.googleapis.com/another-bucket/albums/gala-2026/photo_0001.jpg',
      'https://lh3.googleusercontent.com/a/x=s96-c',
      '/rotaract-logo.png',
      `${GCS}%E0%A4%A`,
    ]) {
      expect(localMediaUrl(src)).toBe(src);
    }
    expect(localMediaUrl(undefined)).toBeUndefined();
  });

  it('lists only files that exist', () => {
    const missing = files.filter((f) => !fs.existsSync(path.join(process.cwd(), 'public/media', f)));
    expect(missing).toEqual([]);
  });
});
