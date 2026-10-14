import type { CommonPowerSyncDatabase, CrudEntry, CrudTransaction } from '@powersync/common';
import type { AuthSession } from '../auth/auth-session';
import { createBackendConnector } from './backend-connector';
import { dismissSyncNotice } from './sync-notices';
import * as notices from './sync-notices';

function entry(index: number): CrudEntry {
  return {
    op: 'PUT',
    table: 'notes',
    id: `0192f5c4-7d1e-7b31-9a51-${String(index).padStart(12, '0')}`,
    opData: { content: `note ${String(index)}` },
  } as unknown as CrudEntry;
}

function fakeDatabase(entries: CrudEntry[]) {
  const complete = jest.fn(() => Promise.resolve());
  const transaction = { crud: entries, complete } as unknown as CrudTransaction;
  const database = {
    getNextCrudTransaction: jest.fn(() => Promise.resolve(transaction)),
  } as unknown as CommonPowerSyncDatabase;
  return { database, complete };
}

/** requestJson always sends a JSON string body. */
function readOperations(init: RequestInit | undefined): { id: string }[] {
  return (JSON.parse(init?.body as string) as { operations: { id: string }[] }).operations;
}

const session = {
  loadAccessToken: () => Promise.resolve('token'),
  refreshAccessToken: () => Promise.resolve('token'),
} as unknown as AuthSession;

function respondWith(statusOf: (id: string) => 'applied' | 'rejected') {
  return jest.fn((_url: string, init?: RequestInit) => {
    const operations = readOperations(init);
    const results = operations.map(({ id }) => ({
      id,
      table: 'notes',
      status: statusOf(id),
      ...(statusOf(id) === 'rejected' && { code: 'VALIDATION_FAILED' }),
    }));
    return Promise.resolve(new Response(JSON.stringify({ results }), { status: 200 }));
  });
}

describe('backend connector uploadData', () => {
  afterEach(() => {
    dismissSyncNotice();
    jest.restoreAllMocks();
  });

  it('uploads in batches of at most 100 and then completes the transaction', async () => {
    const fetchMock = respondWith(() => 'applied');
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const { database, complete } = fakeDatabase(Array.from({ length: 150 }, (_, i) => entry(i)));

    await createBackendConnector(session).uploadData(database);

    const batchSizes = fetchMock.mock.calls.map(([, init]) => readOperations(init).length);
    expect(batchSizes).toEqual([100, 50]);
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it('reports a rejected change and still completes, so the queue moves on', async () => {
    const report = jest.spyOn(notices, 'reportRejectedChange');
    globalThis.fetch = respondWith((id) =>
      id.endsWith('1') ? 'rejected' : 'applied',
    ) as unknown as typeof fetch;
    const { database, complete } = fakeDatabase([entry(0), entry(1)]);

    await createBackendConnector(session).uploadData(database);

    expect(report).toHaveBeenCalledWith('VALIDATION_FAILED');
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it('leaves the transaction in the queue when the network fails', async () => {
    globalThis.fetch = jest.fn(() => Promise.reject(new TypeError('Network request failed')));
    const { database, complete } = fakeDatabase([entry(0)]);

    await expect(createBackendConnector(session).uploadData(database)).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
    });
    expect(complete).not.toHaveBeenCalled();
  });
});
