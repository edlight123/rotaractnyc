import type { BoardMember } from '@/types';

/**
 * Club headshots for current and recent board members, all of them already on
 * the public Leadership page, for when their account has no real photo: an empty
 * field, or the avatar Google makes up (a letter, a silhouette, a penguin).
 * A photo the member uploads in the portal always wins over these.
 */
const PORTRAITS: Record<string, string> = {
  'amado suarez': '/media/board/portraits/amado-suarez-2026.jpg',
  'audrey zvinavashe': '/media/board/2025-2026/audrey-zvinavashe.jpg',
  'caro zamora': '/media/board/2025-2026/caro-zamora.jpg',
  'carolina zamora': '/media/board/2025-2026/caro-zamora.jpg',
  'christina wellington': '/media/board/portraits/christina-wellington.jpg',
  'christina wellington hamid': '/media/board/portraits/christina-wellington.jpg',
  'derin ozgul': '/media/board/portraits/derin-ozgul-2026.jpg',
  'harrison evans': '/media/board/portraits/harrison-evans-2026.jpg',
  'harrison tudor evans': '/media/board/portraits/harrison-evans-2026.jpg',
  'kirk persaud': '/media/board/2025-2026/kirk-persaud.jpg',
  'marina mackinnon': '/media/board/2025-2026/marina-mackinnon.jpg',
  'miriam sophia zapata': '/media/board/portraits/miriam-sophia-zapata-2026.jpg',
  'nicolo carparelli': '/media/board/portraits/nicolo-carparelli-2026.jpg',
  'philipp immler': '/media/board/portraits/philipp-immler.jpg',
  'ted jacquet': '/media/board/portraits/ted-jacquet-2026.jpg',
};

/** "Nicolò  Carparelli" and "nicolo carparelli" are the same person. */
const key = (name: string) =>
  name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().replace(/\s+/g, ' ').toLowerCase();

/** `src` to show first, and `backup` for when `src` can't be loaded. */
export function boardPortrait(member: Pick<BoardMember, 'name' | 'photoURL'>): { src?: string; backup?: string } {
  const club = PORTRAITS[key(member.name || '')];
  const own = /^https?:|^\//.test(member.photoURL || '') ? member.photoURL : undefined;
  if (!own || (club && own.includes('googleusercontent.com'))) return { src: club };
  return { src: own, backup: club };
}
