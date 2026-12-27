/**
 * When the database cannot be read, public pages must fail loudly at runtime so
 * Next.js keeps serving the last good copy, instead of caching a "not found"
 * page or placeholder stories.
 */
const get = jest.fn();
jest.mock('@/lib/firebase/admin', () => {
  const query: Record<string, unknown> = { get: (...args: unknown[]) => get(...args) };
  for (const method of ['collection', 'where', 'orderBy', 'limit', 'doc']) query[method] = () => query;
  return { adminDb: query, serializeDoc: (data: unknown) => data };
});

import {
  getAlbumBySlug,
  getArticleBySlug,
  getCarouselPhotos,
  getEventBySlug,
  getHeroSlides,
  getPublicEvents,
  getPublishedArticles,
} from '@/lib/firebase/queries';

const reads: Array<[string, () => Promise<unknown>]> = [
  ['getEventBySlug', () => getEventBySlug('a-real-event')],
  ['getArticleBySlug', () => getArticleBySlug('a-real-story')],
  ['getAlbumBySlug', () => getAlbumBySlug('a-real-album')],
  ['getPublicEvents', () => getPublicEvents()],
  ['getPublishedArticles', () => getPublishedArticles()],
  ['getHeroSlides', () => getHeroSlides()],
  ['getCarouselPhotos', () => getCarouselPhotos()],
];

describe('public reads when the database is unavailable', () => {
  const phase = process.env.NEXT_PHASE;

  beforeEach(() => {
    get.mockReset().mockRejectedValue(new Error('RESOURCE_EXHAUSTED'));
    jest.spyOn(console, 'error').mockImplementation(() => {});
    delete process.env.NEXT_PHASE;
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (phase === undefined) delete process.env.NEXT_PHASE;
    else process.env.NEXT_PHASE = phase;
  });

  it.each(reads)('%s throws at runtime', async (_name, read) => {
    await expect(read()).rejects.toThrow('RESOURCE_EXHAUSTED');
  });

  it.each(reads)('%s falls back during a build', async (_name, read) => {
    process.env.NEXT_PHASE = 'phase-production-build';
    await expect(read()).resolves.toBeDefined();
  });

  it('still reports a page that truly does not exist as missing', async () => {
    get.mockResolvedValue({ empty: true, docs: [] });
    await expect(getEventBySlug('no-such-event')).resolves.toBeNull();
    await expect(getArticleBySlug('no-such-story')).resolves.toBeNull();
  });
});
