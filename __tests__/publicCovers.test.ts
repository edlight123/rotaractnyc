import { coverImage } from '@/lib/media/covers';
import { boardPortrait } from '@/lib/media/boardPortraits';

const PREP = 'gallery/whatsapp/food-pantry/00000121-PHOTO-2024-11-17-06-37-23.jpg';

describe('coverImage', () => {
  it('crops the cooking photo, from Storage or from the site', () => {
    const storage = `https://firebasestorage.googleapis.com/v0/b/x/o/${encodeURIComponent(PREP)}?alt=media`;
    expect(coverImage(storage)).toMatch(/neighborhood-supper\/cooking/);
    expect(coverImage(`/media/${PREP}`)).toMatch(/neighborhood-supper\/cooking/);
  });

  it('leaves every other picture alone', () => {
    expect(coverImage('/media/albums/gala-2026/photo_0001.jpg')).toBe('/media/albums/gala-2026/photo_0001.jpg');
    expect(coverImage('https://x.test/100%.jpg')).toBe('https://x.test/100%.jpg');
    expect(coverImage(undefined)).toBeUndefined();
  });
});

describe('boardPortrait', () => {
  const club = '/media/board/portraits/amado-suarez-2026.jpg';

  it('replaces an empty photo or a Google avatar with the club headshot', () => {
    expect(boardPortrait({ name: 'Amado Suarez' })).toEqual({ src: club });
    expect(boardPortrait({ name: 'Amado Suarez', photoURL: 'https://lh3.googleusercontent.com/a/x' })).toEqual({ src: club });
  });

  it('prefers an uploaded photo and keeps the headshot as a backup', () => {
    const own = 'https://firebasestorage.googleapis.com/v0/b/x/o/me.jpg';
    expect(boardPortrait({ name: 'Amado Suarez', photoURL: own })).toEqual({ src: own, backup: club });
  });

  it('ignores values that are not a URL', () => {
    expect(boardPortrait({ name: 'Someone Else', photoURL: '$11' })).toEqual({ src: undefined });
  });
});
