import type { BoardMember } from '@/types';

/**
 * Club headshots for board members whose account has no real photo: an empty
 * field, or the avatar Google makes up (a letter, a silhouette, a penguin).
 * A photo the member uploads in the portal always wins over these.
 */
const PORTRAITS: Record<string, string> = {
  'amado suarez': '/media/board/portraits/amado-suarez.jpg',
  'christina wellington': '/media/board/portraits/christina-wellington.jpg',
  'miriam sophia zapata': '/media/board/portraits/miriam-sophia-zapata.jpg',
  'philipp immler': '/media/board/portraits/philipp-immler.jpg',
};

/** `src` to show first, and `backup` for when `src` can't be loaded. */
export function boardPortrait(member: Pick<BoardMember, 'name' | 'photoURL'>): { src?: string; backup?: string } {
  const club = PORTRAITS[(member.name || '').trim().toLowerCase()];
  const own = /^https?:|^\//.test(member.photoURL || '') ? member.photoURL : undefined;
  if (!own || (club && own.includes('googleusercontent.com'))) return { src: club };
  return { src: own, backup: club };
}
