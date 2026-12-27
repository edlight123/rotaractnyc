/** @jest-environment node */
/** PUT /api/portal/articles: only publishers can sign a story as the club. */
import { NextRequest } from 'next/server';

let mockRole = 'president';
const mockUpdate = jest.fn();
const draft = { title: 'T', slug: 't', isPublished: false, author: { id: 'u1', name: 'A Writer', photoURL: 'x' } };

jest.mock('next/cache', () => ({ revalidatePath: jest.fn() }));
jest.mock('next/headers', () => ({ cookies: async () => ({ get: () => ({ value: 'session' }) }) }));
jest.mock('@/lib/notifications', () => ({ notifyNewArticle: jest.fn() }));
jest.mock('@/lib/rateLimit', () => ({
  rateLimit: async () => ({ allowed: true }),
  getRateLimitKey: () => 'k',
  rateLimitResponse: jest.fn(),
}));
jest.mock('@/lib/firebase/admin', () => ({
  adminAuth: { verifySessionCookie: async () => ({ uid: 'u1' }) },
  adminDb: {
    collection: (name: string) => {
      if (name === 'members') return { doc: () => ({ get: async () => ({ exists: true, data: () => ({ role: mockRole, status: 'active' }) }) }) };
      if (name === 'committees') {
        const query = { where: () => query, limit: () => query, get: async () => ({ empty: true }) };
        return query;
      }
      return { doc: () => ({ get: async () => ({ exists: true, data: () => draft }), update: mockUpdate }) };
    },
  },
  serializeDoc: (d: unknown) => d,
}));

import { PUT } from '@/app/api/portal/articles/route';

const put = (body: object) =>
  PUT(new NextRequest('http://localhost/api/portal/articles', { method: 'PUT', body: JSON.stringify({ id: 'a1', ...body }) }));

beforeEach(() => {
  mockRole = 'president';
  mockUpdate.mockReset();
});

test('a board member can sign as the club, and the writer stays on record', async () => {
  expect((await put({ signAsClub: true })).status).toBe(200);
  expect(mockUpdate.mock.calls[0][0].author).toEqual({ id: 'u1', name: 'Rotaract Club at the United Nations', photoURL: null });
});

test('an ordinary edit leaves the signature alone', async () => {
  await put({ title: 'New' });
  expect(mockUpdate.mock.calls[0][0]).not.toHaveProperty('author');
});

test('a member cannot sign their own draft as the club', async () => {
  mockRole = 'member';
  expect((await put({ signAsClub: true })).status).toBe(200);
  expect(mockUpdate.mock.calls[0][0]).not.toHaveProperty('author');
});
