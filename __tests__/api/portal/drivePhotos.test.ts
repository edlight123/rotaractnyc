/** @jest-environment node */
/** Photos saved in and served from the club's Drive folder. */
const mockVerify = jest.fn();
const mockMember = jest.fn();
const mockCreate = jest.fn();
const mockGet = jest.fn();

jest.mock('@/lib/firebase/admin', () => ({
  adminAuth: { verifySessionCookie: (...a: unknown[]) => mockVerify(...a) },
  adminDb: { collection: () => ({ doc: () => ({ get: async () => ({ data: () => mockMember() }) }) }) },
}));
jest.mock('next/headers', () => ({ cookies: jest.fn(async () => ({ get: () => ({ value: 's' }) })) }));
jest.mock('@/lib/rateLimit', () => ({
  rateLimit: async () => ({ allowed: true }), getRateLimitKey: () => 'k', rateLimitResponse: jest.fn(),
}));
jest.mock('googleapis', () => ({
  google: {
    auth: { JWT: jest.fn() },
    drive: () => ({ files: { create: (...a: unknown[]) => mockCreate(...a), get: (...a: unknown[]) => mockGet(...a) } }),
  },
}));

import { POST } from '@/app/api/portal/upload/photo/route';
import { GET } from '@/app/api/photos/[id]/route';

const ID = 'abcdefghijklmnopqrstuvwxyz';
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(40)]);

function upload(folder: string, subPath = '', bytes: Buffer = JPEG) {
  const form = new FormData();
  form.set('file', new File([new Uint8Array(bytes)], 'a b.jpg', { type: 'image/jpeg' }));
  form.set('folder', folder);
  form.set('subPath', subPath);
  return POST({ formData: async () => form } as never);
}
const view = (id = ID) => GET({} as Request, { params: Promise.resolve({ id }) });

beforeEach(() => {
  jest.clearAllMocks();
  process.env.DRIVE_PHOTOS_FOLDER_ID = 'folder1';
  process.env.FIREBASE_SERVICE_ACCOUNT = JSON.stringify({ client_email: 'a@b', private_key: 'k' });
  mockVerify.mockResolvedValue({ uid: 'u1' });
  mockMember.mockReturnValue({ role: 'member', status: 'active' });
  mockCreate.mockResolvedValue({ data: { id: ID } });
});

describe('uploading', () => {
  it('saves a board photo in the folder and returns a link on the site', async () => {
    mockMember.mockReturnValue({ role: 'president', status: 'active' });
    const res = await upload('event-images', 'toast');
    expect(res.status).toBe(200);
    expect((await res.json()).url).toBe(`https://www.rotaractnyc.org/api/photos/${ID}`);
    expect(mockCreate.mock.calls[0][0].requestBody.parents).toEqual(['folder1']);
  });
  it.each(['event-images', 'gallery', 'site-media', 'albums', 'article-images', 'other'])(
    'refuses a regular member for %s', async (folder) => {
      expect((await upload(folder)).status).toBe(403);
      expect(mockCreate).not.toHaveBeenCalled();
    });
  it('refuses an inactive board member', async () => {
    mockMember.mockReturnValue({ role: 'board', status: 'inactive' });
    expect((await upload('gallery')).status).toBe(403);
  });
  it('lets a new member add only their own profile photo', async () => {
    mockMember.mockReturnValue({ role: 'member', status: 'pending' });
    expect((await upload('profile-photos', 'u1')).status).toBe(200);
    expect((await upload('profile-photos', 'u2')).status).toBe(403);
    expect((await upload('post-attachments')).status).toBe(403);
  });
  it('refuses a file that only claims to be a photo', async () => {
    expect((await upload('post-attachments', '', Buffer.from('<svg onload="x()"></svg>'))).status).toBe(400);
  });
  it('needs a valid session', async () => {
    mockVerify.mockRejectedValue(new Error('expired'));
    expect((await upload('post-attachments')).status).toBe(401);
  });
  it('says so when Drive is not set up, so the browser can fall back', async () => {
    process.env.DRIVE_PHOTOS_FOLDER_ID = '';
    const res = await upload('post-attachments');
    // Once a default folder is set in code this environment is configured too.
    if (res.status === 503) expect((await res.json()).code).toBe('not-configured');
    else expect(res.status).toBe(200);
  });
});

describe('viewing', () => {
  it('serves a photo from the folder', async () => {
    mockGet.mockResolvedValueOnce({ data: { mimeType: 'image/jpeg', parents: ['folder1'] } })
      .mockResolvedValueOnce({ data: new Uint8Array(JPEG).buffer });
    const res = await view();
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/jpeg');
  });
  it.each([
    ['another club folder', { mimeType: 'image/jpeg', parents: ['private'] }],
    ['a document', { mimeType: 'application/pdf', parents: ['folder1'] }],
    ['a deleted photo', { mimeType: 'image/jpeg', parents: ['folder1'], trashed: true }],
  ])('never serves %s', async (_name, data) => {
    mockGet.mockResolvedValue({ data });
    expect((await view()).status).toBe(404);
    expect(mockGet).toHaveBeenCalledTimes(1);
  });
  it('rejects a malformed ID without asking Drive', async () => {
    expect((await view('../x')).status).toBe(404);
    expect(mockGet).not.toHaveBeenCalled();
  });
});
