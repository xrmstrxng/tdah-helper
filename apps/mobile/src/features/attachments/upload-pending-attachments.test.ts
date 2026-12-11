import type { CommonPowerSyncDatabase } from '@powersync/common';
import type { AuthSession } from '../../shared/auth/auth-session';
import { findLocalFile, uploadFile } from '../../shared/attachments/attachment-files';
import type { AttachmentListRow } from './queries';
import { uploadAttachment, uploadPendingAttachments } from './upload-pending-attachments';

jest.mock('../../shared/attachments/attachment-files', () => ({
  findLocalFile: jest.fn(),
  uploadFile: jest.fn(),
}));

const mockFindLocalFile = jest.mocked(findLocalFile);
const mockUploadFile = jest.mocked(uploadFile);

const session = {
  loadAccessToken: () => Promise.resolve('token'),
  refreshAccessToken: () => Promise.resolve('token'),
} as unknown as AuthSession;

const now = () => new Date('2026-11-24T12:00:00.000Z');

function attachment(id: string): AttachmentListRow {
  return {
    id,
    note_id: 'note',
    storage_key: null,
    mime_type: 'image/jpeg',
    size_bytes: 1000,
    width: 10,
    height: 10,
    status: 'pending',
  };
}

function fakeDatabase() {
  const execute = jest.fn((_sql: string, _params?: unknown[]) => Promise.resolve());
  return { db: { execute } as unknown as CommonPowerSyncDatabase, execute };
}

function mockFetch(implementation: () => Promise<Response>) {
  const mock = jest.fn(implementation);
  globalThis.fetch = mock;
  return mock;
}

function respond(status: number, body: unknown) {
  return Promise.resolve(new Response(JSON.stringify(body), { status }));
}

const presigned = {
  upload_url: 'http://storage.test/put',
  method: 'PUT',
  headers: { 'Content-Type': 'image/jpeg' },
  storage_key: 'users/u/attachments/a',
  expires_at: '2026-11-24T12:15:00.000Z',
};

describe('uploadAttachment', () => {
  beforeEach(() => {
    mockFindLocalFile.mockReturnValue('file:///a.jpg');
    mockUploadFile.mockResolvedValue(200);
  });

  it('uploads the kept file and records its storage key (attachments rule 4)', async () => {
    mockFetch(() => respond(200, presigned));
    const { db, execute } = fakeDatabase();
    expect(await uploadAttachment(db, session, attachment('a'), now)).toBe('uploaded');
    expect(mockUploadFile).toHaveBeenCalledWith('a', presigned.upload_url, presigned.headers);
    expect(execute.mock.calls[0]?.[1]).toEqual([
      'uploaded',
      presigned.storage_key,
      now().toISOString(),
      'a',
    ]);
  });

  it('marks a file the API refuses for good as failed', async () => {
    mockFetch(() => respond(413, { code: 'ATTACHMENT_TOO_LARGE' }));
    const { db, execute } = fakeDatabase();
    expect(await uploadAttachment(db, session, attachment('a'), now)).toBe('failed');
    expect(execute.mock.calls[0]?.[1]?.[0]).toBe('failed');
  });

  it('waits for the next run when offline or when the storage refuses the PUT', async () => {
    mockFetch(() => Promise.reject(new TypeError('offline')));
    const { db, execute } = fakeDatabase();
    expect(await uploadAttachment(db, session, attachment('a'), now)).toBe('retry-later');

    mockFetch(() => respond(200, presigned));
    mockUploadFile.mockResolvedValue(403);
    expect(await uploadAttachment(db, session, attachment('a'), now)).toBe('retry-later');
    expect(execute).not.toHaveBeenCalled();
  });

  it('leaves attachments added on another device alone', async () => {
    mockFindLocalFile.mockReturnValue(null);
    const fetchMock = mockFetch(() => respond(200, presigned));
    const { db } = fakeDatabase();
    expect(await uploadAttachment(db, session, attachment('a'), now)).toBe('not-here');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('uploadPendingAttachments', () => {
  it('stops at the first upload that has to wait', async () => {
    mockFindLocalFile.mockReturnValue('file:///a.jpg');
    const fetchMock = mockFetch(() => Promise.reject(new TypeError('offline')));
    const { db } = fakeDatabase();
    await uploadPendingAttachments(db, session, [attachment('a'), attachment('b')], now);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
