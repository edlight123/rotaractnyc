/**
 * Server-side Firestore query helpers.
 * Used by public pages to fetch data with fallback to defaults.
 */
import { adminDb, serializeDoc } from './admin';
import {
  defaultEvents,
  defaultArticles,
  defaultBoard,
  defaultGallery,
  defaultTestimonials,
} from '@/lib/defaults/data';
import { redactEventForPublic, redactEventsForPublic } from '@/lib/utils/eventGating';
import type {
  RotaractEvent,
  Article,
  BoardMember,
  GalleryImage,
  PhotoAlbum,
  Testimonial,
  ImpactStat,
} from '@/types';
import { IMPACT_STATS } from '@/lib/constants';

/**
 * What to do when the database cannot be read (outage, daily quota used up).
 *
 * At runtime we rethrow: Next.js then keeps serving the last good copy of the
 * page. Returning placeholders or null here would replace that copy with
 * sample content or a "not found" page, which is what visitors saw when the
 * free Firestore quota ran out in December 2026.
 *
 * During a build there is no earlier copy, so the fallback keeps the build
 * from failing.
 */
function onReadFailure<T>(name: string, error: unknown, fallback: T): T {
  console.error(`${name} error:`, error);
  if (process.env.NEXT_PHASE === 'phase-production-build') return fallback;
  throw error;
}

// ---- Events ----

/**
 * Collapse recurring event series to a single card for public display.
 *
 * A recurring series (parent + monthly occurrences) is stored as many event
 * docs so the portal can track RSVP/check-in per date — but the public site
 * should show only ONE card per series: the next upcoming occurrence (so people
 * register for the next date, not months in advance). The visible card rolls
 * forward automatically as each occurrence passes. Non-recurring events pass
 * through untouched. Result is sorted by date ascending.
 */
export function collapseRecurringSeries(events: RotaractEvent[]): RotaractEvent[] {
  const now = new Date().toISOString();
  const groups = new Map<string, RotaractEvent[]>();

  for (const e of events) {
    const key = e.recurrenceParentId || e.id; // parent + children share the parent id
    const group = groups.get(key);
    if (group) group.push(e);
    else groups.set(key, [e]);
  }

  const representatives: RotaractEvent[] = [];
  Array.from(groups.values()).forEach((group: RotaractEvent[]) => {
    if (group.length === 1) {
      representatives.push(group[0]);
      return;
    }
    const upcoming = group
      .filter((e) => e.date >= now)
      .sort((a, b) => a.date.localeCompare(b.date));
    // Prefer the next upcoming occurrence; if the whole series is past, keep the
    // most recent one so it still appears in event history.
    const latestPast = group.slice().sort((a, b) => b.date.localeCompare(a.date))[0];
    representatives.push(upcoming[0] ?? latestPast);
  });

  return representatives.sort((a, b) => a.date.localeCompare(b.date));
}

export async function getPublicEvents(): Promise<RotaractEvent[]> {
  try {
    const snap = await adminDb
      .collection('events')
      .where('isPublic', '==', true)
      .where('status', '==', 'published')
      .orderBy('date', 'asc')
      .get();

    if (snap.empty) return redactEventsForPublic(defaultEvents);
    const events = snap.docs.map((d) => serializeDoc({ id: d.id, ...d.data() }) as RotaractEvent);
    // Redact BEFORE the data leaves the server. These props are serialised
    // into the RSC payload, so a field merely not rendered is still shipped.
    return redactEventsForPublic(collapseRecurringSeries(events));
  } catch (e) {
    return onReadFailure('getPublicEvents', e, defaultEvents);
  }
}

export async function getEventBySlug(slug: string): Promise<RotaractEvent | null> {
  try {
    const snap = await adminDb
      .collection('events')
      .where('slug', '==', slug)
      .where('isPublic', '==', true)
      .limit(1)
      .get();

    if (!snap.empty) {
      return redactEventForPublic(
        serializeDoc({ id: snap.docs[0].id, ...snap.docs[0].data() }) as RotaractEvent,
      );
    }
    // fallback
    const fallback = defaultEvents.find((e) => e.slug === slug);
    return fallback ? redactEventForPublic(fallback) : null;
  } catch (e) {
    const fallback = defaultEvents.find((event) => event.slug === slug);
    return onReadFailure('getEventBySlug', e, fallback ? redactEventForPublic(fallback) : null);
  }
}

// ---- Articles ----

export async function getPublishedArticles(): Promise<Article[]> {
  try {
    const snap = await adminDb
      .collection('articles')
      .where('isPublished', '==', true)
      .orderBy('publishedAt', 'desc')
      .get();

    if (snap.empty) return defaultArticles;
    return snap.docs.map((d) => serializeDoc({ id: d.id, ...d.data() }) as Article);
  } catch (e) {
    return onReadFailure('getPublishedArticles', e, defaultArticles);
  }
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  try {
    const snap = await adminDb
      .collection('articles')
      .where('slug', '==', slug)
      .where('isPublished', '==', true)
      .limit(1)
      .get();

    if (!snap.empty) {
      return serializeDoc({ id: snap.docs[0].id, ...snap.docs[0].data() }) as Article;
    }
    return defaultArticles.find((a) => a.slug === slug) ?? null;
  } catch (e) {
    return onReadFailure('getArticleBySlug', e, defaultArticles.find((a) => a.slug === slug) ?? null);
  }
}

// ---- Board / Leadership ----
//
// Single source of truth: the `members` collection. A member appears on the
// public Leadership page when:
//   - role ∈ {president, board, treasurer}
//   - status === 'active'
//
// Display title is `boardTitle` (free-form, usually one of ROTARACT_BOARD_TITLES)
// with a sensible fallback derived from the role. Display order comes from
// `boardOrder` (lower = earlier; missing = end of list).

export async function getBoardMembers(): Promise<BoardMember[]> {
  try {
    const membersSnap = await adminDb
      .collection('members')
      .where('role', 'in', ['board', 'president', 'treasurer'])
      .where('status', '==', 'active')
      .get();

    if (membersSnap.empty) return defaultBoard;

    return membersSnap.docs
      .map((d) => {
        const m = d.data();
        const title =
          m.boardTitle ||
          (m.role === 'president'
            ? 'President'
            : m.role === 'treasurer'
            ? 'Treasurer'
            : m.committee || 'Board Member');
        return {
          id: d.id,
          name: m.displayName || `${m.firstName || ''} ${m.lastName || ''}`.trim(),
          title,
          photoURL: m.photoURL || '',
          bio: m.bio || '',
          linkedIn: m.linkedIn || '',
          order: typeof m.boardOrder === 'number' ? m.boardOrder : 999,
        } as BoardMember;
      })
      .sort((a, b) => {
        const ao = a.order ?? 999;
        const bo = b.order ?? 999;
        if (ao !== bo) return ao - bo;
        return (a.name || '').localeCompare(b.name || '');
      });
  } catch (e) {
    return onReadFailure('getBoardMembers', e, defaultBoard);
  }
}

// ---- Past boards ----
// One `pastBoards` doc per Rotary year (doc id = year slug, e.g. "2025-2026"),
// written from the portal Board Manager. Newest year first.

export interface PastBoard {
  year: string;
  members: Array<{ name: string; title: string; photoURL?: string }>;
}

export async function getPastBoards(): Promise<PastBoard[]> {
  try {
    const snap = await adminDb.collection('pastBoards').get();
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          year: String(data.year || d.id),
          members: Array.isArray(data.members) ? data.members : [],
        } as PastBoard;
      })
      .filter((b) => b.members.length > 0)
      .sort((a, b) => b.year.localeCompare(a.year));
  } catch (e) {
    return onReadFailure('getPastBoards', e, []);
  }
}

// ---- Gallery ----

export async function getGalleryImages(): Promise<GalleryImage[]> {
  try {
    const snap = await adminDb
      .collection('gallery')
      .orderBy('createdAt', 'desc')
      .limit(24)
      .get();

    if (snap.empty) return defaultGallery;
    return snap.docs.map((d) => serializeDoc({ id: d.id, ...d.data() }) as GalleryImage);
  } catch (e) {
    return onReadFailure('getGalleryImages', e, defaultGallery);
  }
}

// ---- Hero Slides ----

export interface HeroSlide {
  id: string;
  url: string;
  storagePath: string;
  order: number;
  createdAt: string;
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  try {
    // Tier 1: explicit hero slides from site_media
    const snap = await adminDb
      .collection('site_media')
      .where('section', '==', 'hero')
      .orderBy('order', 'asc')
      .get();

    if (!snap.empty) {
      return snap.docs.map((d) => serializeDoc({ id: d.id, ...d.data() }) as HeroSlide);
    }

    // Tier 2: auto-populate from album photos (2 per album, most liked first)
    return await getHeroPhotosFromAlbums();
  } catch (e) {
    return onReadFailure('getHeroSlides', e, []);
  }
}

/**
 * Picks up to 2 photos per public album for the hero slideshow.
 *
 * Selection priority per album:
 *   1. Most liked photos (community favourites)
 *   2. isFeatured photos
 *   3. First photos by order
 */
async function getHeroPhotosFromAlbums(perAlbum = 2): Promise<HeroSlide[]> {
  try {
    const albumSnap = await adminDb
      .collection('albums')
      .where('isPublic', '==', true)
      .orderBy('date', 'desc')
      .limit(10)
      .get();

    if (albumSnap.empty) return [];

    const picks: HeroSlide[] = [];
    let order = 0;

    for (const albumDoc of albumSnap.docs) {
      const albumId = albumDoc.id;
      const chosen: GalleryImage[] = [];

      // Try most-liked first
      try {
        const likedSnap = await adminDb
          .collection('gallery')
          .where('albumId', '==', albumId)
          .where('likes', '>=', 1)
          .orderBy('likes', 'desc')
          .limit(perAlbum)
          .get();
        likedSnap.docs.forEach((d) =>
          chosen.push(serializeDoc({ id: d.id, ...d.data() }) as GalleryImage)
        );
      } catch { /* index may not exist yet */ }

      // Fill remaining with featured photos
      if (chosen.length < perAlbum) {
        const chosenIds = new Set(chosen.map((p) => p.id));
        try {
          const featSnap = await adminDb
            .collection('gallery')
            .where('albumId', '==', albumId)
            .where('isFeatured', '==', true)
            .orderBy('order', 'asc')
            .limit(perAlbum)
            .get();
          featSnap.docs.forEach((d) => {
            if (chosen.length < perAlbum && !chosenIds.has(d.id)) {
              chosen.push(serializeDoc({ id: d.id, ...d.data() }) as GalleryImage);
              chosenIds.add(d.id);
            }
          });
        } catch { /* index may not exist yet */ }
      }

      // Final fallback: first photos by order
      if (chosen.length < perAlbum) {
        const chosenIds = new Set(chosen.map((p) => p.id));
        const fallSnap = await adminDb
          .collection('gallery')
          .where('albumId', '==', albumId)
          .orderBy('order', 'asc')
          .limit(perAlbum + chosen.length)
          .get();
        fallSnap.docs.forEach((d) => {
          if (chosen.length < perAlbum && !chosenIds.has(d.id)) {
            chosen.push(serializeDoc({ id: d.id, ...d.data() }) as GalleryImage);
          }
        });
      }

      // Convert to HeroSlide shape
      for (const photo of chosen) {
        picks.push({
          id: photo.id,
          url: photo.url,
          storagePath: photo.storagePath || '',
          order: order++,
          createdAt: photo.createdAt,
        });
      }
    }

    return picks;
  } catch (e) {
    return onReadFailure('getHeroPhotosFromAlbums', e, []);
  }
}

// ---- Photo Albums ----

export async function getPublicAlbums(): Promise<PhotoAlbum[]> {
  try {
    const snap = await adminDb
      .collection('albums')
      .where('isPublic', '==', true)
      .orderBy('date', 'desc')
      .get();

    if (snap.empty) return [];
    return snap.docs.map((d) => serializeDoc({ id: d.id, ...d.data() }) as PhotoAlbum);
  } catch (e) {
    return onReadFailure('getPublicAlbums', e, []);
  }
}

export async function getAlbumBySlug(slug: string): Promise<PhotoAlbum | null> {
  try {
    const snap = await adminDb
      .collection('albums')
      .where('slug', '==', slug)
      .limit(1)
      .get();

    if (snap.empty) return null;
    return serializeDoc({ id: snap.docs[0].id, ...snap.docs[0].data() }) as PhotoAlbum;
  } catch (e) {
    return onReadFailure('getAlbumBySlug', e, null);
  }
}

export async function getAlbumPhotos(albumId: string, limit?: number): Promise<GalleryImage[]> {
  try {
    let query: FirebaseFirestore.Query = adminDb
      .collection('gallery')
      .where('albumId', '==', albumId)
      .orderBy('order', 'asc');

    if (limit) query = query.limit(limit);

    const snap = await query.get();
    return snap.docs.map((d) => serializeDoc({ id: d.id, ...d.data() }) as GalleryImage);
  } catch (e) {
    return onReadFailure('getAlbumPhotos', e, []);
  }
}

/**
 * Returns up to `limit` photos for the public homepage carousel.
 *
 * Tier 1 — liked photos ordered by likes desc (most community love first).
 * Tier 2 — isFeatured photos fill any remaining slots so the carousel is
 *           always populated from day one, before likes accumulate.
 *
 * As members like photos, tier-2 placeholders are naturally pushed out.
 */
export async function getCarouselPhotos(limit = 10): Promise<GalleryImage[]> {
  try {
    // Tier 1: top liked photos
    const likedSnap = await adminDb
      .collection('gallery')
      .where('likes', '>=', 1)
      .orderBy('likes', 'desc')
      .limit(limit)
      .get();

    const liked = likedSnap.docs.map((d) => serializeDoc({ id: d.id, ...d.data() }) as GalleryImage);

    if (liked.length >= limit) return liked;

    // Tier 2: fill remaining slots with featured photos not already shown
    const likedIds = new Set(liked.map((p) => p.id));
    const needed   = limit - liked.length;

    const featSnap = await adminDb
      .collection('gallery')
      .where('isFeatured', '==', true)
      .orderBy('order', 'asc')
      .limit(needed + liked.length) // slight over-fetch to account for any overlap
      .get();

    const featured = featSnap.docs
      .map((d) => serializeDoc({ id: d.id, ...d.data() }) as GalleryImage)
      .filter((p) => !likedIds.has(p.id))
      .slice(0, needed);

    return [...liked, ...featured];
  } catch (e) {
    console.error('getCarouselPhotos error:', e);
    // Final fallback: grab any recent gallery photos
    try {
      const snap = await adminDb
        .collection('gallery')
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .get();
      return snap.docs.map((d) => serializeDoc({ id: d.id, ...d.data() }) as GalleryImage);
    } catch (fallbackError) {
      return onReadFailure('getCarouselPhotos fallback', fallbackError, []);
    }
  }
}

// ---- Testimonials ----

export async function getTestimonials(): Promise<Testimonial[]> {
  try {
    const snap = await adminDb
      .collection('testimonials')
      .where('isActive', '==', true)
      .orderBy('order', 'asc')
      .get();

    // No fallback to placeholder testimonials: showing a fabricated named quote
    // is worse than showing nothing. The homepage hides the section when empty.
    if (snap.empty) return [];
    return snap.docs.map((d) => serializeDoc({ id: d.id, ...d.data() }) as Testimonial);
  } catch (e) {
    return onReadFailure('getTestimonials', e, []);
  }
}

// ---- Impact Stats ----

export async function getImpactStats(): Promise<ImpactStat[]> {
  try {
    const doc = await adminDb.collection('settings').doc('site').get();
    if (doc.exists) {
      const data = doc.data();
      if (data?.impactStats && Array.isArray(data.impactStats) && data.impactStats.length > 0) {
        return data.impactStats as ImpactStat[];
      }
    }
    return [...IMPACT_STATS];
  } catch (e) {
    return onReadFailure('getImpactStats', e, [...IMPACT_STATS]);
  }
}


