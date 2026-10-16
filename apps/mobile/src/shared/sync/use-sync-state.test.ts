import { act, renderHook } from '@testing-library/react-native';
import { OFFLINE_GRACE_MS, useSyncState } from './use-sync-state';

let mockStatus = {
  connected: false,
  hasSynced: true,
  downloadError: undefined as Error | undefined,
};
jest.mock('@powersync/react', () => ({
  useStatus: () => mockStatus,
  useQuery: () => ({ data: [{ count: 0 }] }),
}));
jest.mock('./sync-notices', () => ({ useSyncNotice: () => undefined }));

describe('useSyncState', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockStatus = { connected: false, hasSynced: true, downloadError: undefined };
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('does not flash offline while a reopened app reconnects', async () => {
    const { result, rerender } = await renderHook(() => useSyncState());
    expect(result.current.isOffline).toBe(false);
    mockStatus = { ...mockStatus, connected: true };
    await rerender({});
    await act(() => {
      jest.advanceTimersByTime(OFFLINE_GRACE_MS);
    });
    expect(result.current.isOffline).toBe(false);
  });

  it('shows offline once the connection stays down', async () => {
    const { result } = await renderHook(() => useSyncState());
    await act(() => {
      jest.advanceTimersByTime(OFFLINE_GRACE_MS);
    });
    expect(result.current.isOffline).toBe(true);
  });
});
