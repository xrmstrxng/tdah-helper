import { act, renderHook } from '@testing-library/react-native';
import { updateNote } from '../repository';
import { DRAFT_DEBOUNCE_MS } from './use-capture-note';
import { useNoteEditor } from './use-note-editor';

jest.mock('expo-crypto', () => ({ getRandomBytes: () => new Uint8Array(16) }));
jest.mock('../repository', () => ({ updateNote: jest.fn(() => Promise.resolve()) }));

const mockDb = {};
const mockRow = { id: 'n1', title: 'Gifts', content: 'book', deleted_at: null };
jest.mock('@powersync/react', () => ({
  usePowerSync: () => mockDb,
  useQuery: () => ({ data: [mockRow], isLoading: false }),
}));

const NOW = new Date('2026-10-15T12:00:00.000Z');
const clock = () => NOW;

describe('useNoteEditor', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.mocked(updateNote).mockClear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('loads the note and saves an edit 300 ms after typing stops', async () => {
    const { result } = await renderHook(() => useNoteEditor('n1', clock));
    expect(result.current.title).toBe('Gifts');
    await act(() => {
      result.current.setContent('book, scarf');
    });
    jest.advanceTimersByTime(DRAFT_DEBOUNCE_MS - 1);
    expect(updateNote).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(updateNote).toHaveBeenCalledWith(
      {},
      'n1',
      { title: 'Gifts', content: 'book, scarf' },
      NOW,
    );
  });

  it('saves right away when leaving the screen mid-typing', async () => {
    const { result, unmount } = await renderHook(() => useNoteEditor('n1', clock));
    await act(() => {
      result.current.setTitle('Gift ideas');
    });
    await unmount();
    expect(updateNote).toHaveBeenCalledTimes(1);
    expect(jest.mocked(updateNote).mock.calls[0]?.[2]).toEqual({
      title: 'Gift ideas',
      content: 'book',
    });
  });

  it('writes nothing when the note was only read (auto-archive rule 1)', async () => {
    const { unmount } = await renderHook(() => useNoteEditor('n1', clock));
    await unmount();
    expect(updateNote).not.toHaveBeenCalled();
  });
});
