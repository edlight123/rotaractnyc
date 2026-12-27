/** @jest-environment node */
/** GET /api/portal/announcements only returns posts meant for the reader. */
const posts = [
  { id: 'a', audience: 'all' },
  { id: 'm', audience: 'members' },
  { id: 'b', audience: 'board' },
  { id: 'old' },
];
let mockMember: Record<string, unknown> | undefined;
let mockCookie: string | undefined;
const mockVerify = jest.fn();

jest.mock('next/headers', () => ({
  cookies: async () => ({ get: () => (mockCookie ? { value: mockCookie } : undefined) }),
}));
jest.mock('@/lib/push', () => ({ sendPushToMembers: jest.fn() }));
jest.mock('@/lib/firebase/admin', () => ({
  adminAuth: { verifySessionCookie: (...args: unknown[]) => mockVerify(...args) },
  adminDb: {
    collection: (name: string) => {
      if (name === 'members') return { doc: () => ({ get: async () => ({ data: () => mockMember }) }) };
      const query = {
        orderBy: () => query,
        limit: () => query,
        get: async () => ({ docs: posts.map(({ id, ...data }) => ({ id, data: () => data })) }),
      };
      return query;
    },
  },
  serializeDoc: (d: unknown) => d,
}));

import { GET } from '@/app/api/portal/announcements/route';

const ids = async () => (await (await GET()).json()).map((p: { id: string }) => p.id);

beforeEach(() => {
  mockCookie = 'session';
  mockVerify.mockReset().mockResolvedValue({ uid: 'u1' });
});

test('signed-out visitors get nothing', async () => {
  mockCookie = undefined;
  expect((await GET()).status).toBe(401);
});

test('an expired session gets nothing', async () => {
  mockVerify.mockRejectedValue(new Error('expired'));
  expect((await GET()).status).toBe(401);
});

test('pending applicants only see posts for everyone', async () => {
  mockMember = { role: 'member', status: 'pending' };
  expect(await ids()).toEqual(['a', 'old']);
});

test('members do not see board posts', async () => {
  mockMember = { role: 'member', status: 'active' };
  expect(await ids()).toEqual(['a', 'm', 'old']);
});

test('the board sees everything', async () => {
  mockMember = { role: 'treasurer', status: 'active' };
  expect(await ids()).toEqual(['a', 'm', 'b', 'old']);
});

test('a former board member no longer sees board posts', async () => {
  mockMember = { role: 'board', status: 'inactive' };
  expect(await ids()).toEqual(['a', 'old']);
});
