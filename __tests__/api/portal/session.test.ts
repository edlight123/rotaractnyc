/** Who may become an active member by signing in. */
const verifyIdToken = jest.fn();
let members: Record<string, any>;

const snapOf = (id: string) => ({ id, exists: !!members[id], data: () => members[id], ref: refOf(id) });
function refOf(id: string): any {
  return {
    get: async () => snapOf(id),
    set: async (d: any) => { members[id] = d; },
    update: async (d: any) => { members[id] = { ...members[id], ...d }; },
    delete: async () => { delete members[id]; },
  };
}

jest.mock('@/lib/firebase/admin', () => ({
  adminAuth: {
    verifyIdToken: (...a: any[]) => verifyIdToken(...a),
    createSessionCookie: async () => 'cookie',
    setCustomUserClaims: async () => {},
  },
  adminDb: {
    collection: (name: string) =>
      name === 'members'
        ? {
            doc: (id: string) => refOf(id),
            where: (f: string, _o: string, v: string) => ({
              limit: () => ({
                get: async () => ({
                  docs: Object.keys(members).filter((k) => members[k][f] === v).map(snapOf),
                }),
              }),
            }),
          }
        : { doc: () => ({ get: async () => ({ exists: false }), set: async () => {} }) },
  },
}));
jest.mock('next/headers', () => ({ cookies: async () => ({ set: () => {}, delete: () => {} }) }));
jest.mock('@/lib/rateLimit', () => ({
  rateLimit: async () => ({ allowed: true }),
  getRateLimitKey: () => 'k',
  rateLimitResponse: () => new Response(null, { status: 429 }),
}));

import { POST } from '@/app/api/portal/auth/session/route';

const UID = 'u'.repeat(28);
const OTHER_UID = 'x'.repeat(28);
const INVITE_ID = 'A1b2C3d4E5f6G7h8I9j0';
const signIn = async (verified = true) => {
  verifyIdToken.mockResolvedValue({ uid: UID, email: 'New@x.org', email_verified: verified });
  return (await POST(new Request('http://localhost/x', { method: 'POST', body: JSON.stringify({ idToken: 't' }) }))).json();
};

beforeEach(() => { members = {}; delete process.env.ADMIN_ALLOWLIST; });

test('a real invite activates with the invited role', async () => {
  members[INVITE_ID] = { email: 'new@x.org', role: 'board', status: 'pending', invitedAt: 'now' };
  expect((await signIn()).accountType).toBe('member');
  expect(members[UID]).toMatchObject({ status: 'active', role: 'board' });
  expect(members[INVITE_ID]).toBeUndefined();
});

test('a self-written invite does not activate', async () => {
  members[UID] = { email: 'new@x.org', role: 'president', status: 'pending', invitedAt: 'now' };
  expect((await signIn()).accountType).toBe('supporter');
  expect(members[UID].status).toBe('pending');
});

test("an invite forged on another user's own record is ignored", async () => {
  members[OTHER_UID] = { email: 'new@x.org', role: 'president', status: 'pending', invitedAt: 'now' };
  expect((await signIn()).accountType).toBe('supporter');
  expect(members[UID]).toBeUndefined();
});

test('an unverified email cannot claim an invite or the admin list', async () => {
  process.env.ADMIN_ALLOWLIST = 'new@x.org';
  members[INVITE_ID] = { email: 'new@x.org', role: 'board', status: 'pending', invitedAt: 'now' };
  members[UID] = { email: 'new@x.org', status: 'pending' };
  expect((await signIn(false)).accountType).toBe('supporter');
  expect(members[UID].status).toBe('pending');
});

test('merging an invite keeps only the invited privileges', async () => {
  members[INVITE_ID] = { email: 'new@x.org', status: 'pending', invitedAt: 'now' };
  members[UID] = { email: 'new@x.org', role: 'president', boardTitle: 'President', orgEmail: 'a@b.c', status: 'pending', bio: 'hi' };
  await signIn();
  expect(members[UID]).toMatchObject({ role: 'member', status: 'active', bio: 'hi' });
  expect(members[UID].boardTitle).toBeUndefined();
  expect(members[UID].orgEmail).toBeUndefined();
});

test('alumni records stay alumni after sign-in', async () => {
  members[INVITE_ID] = { email: 'new@x.org', role: 'board', status: 'alumni', invitedAt: 'now' };
  expect((await signIn()).accountType).toBe('supporter');
  expect(members[UID].status).toBe('alumni');
});

test('an already active member is left alone', async () => {
  members[INVITE_ID] = { email: 'new@x.org', role: 'member', status: 'pending', invitedAt: 'now' };
  members[UID] = { email: 'new@x.org', role: 'president', status: 'active' };
  await signIn();
  expect(members[UID].role).toBe('president');
});
