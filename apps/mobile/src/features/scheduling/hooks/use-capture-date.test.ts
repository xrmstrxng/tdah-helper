import { act, renderHook } from '@testing-library/react-native';
import { initI18n } from '../../../i18n/i18n';
import { createNoteEvent } from '../repository';
import { useCaptureDate } from './use-capture-date';

initI18n();

jest.mock('expo-crypto', () => ({ getRandomBytes: () => new Uint8Array(16) }));
jest.mock('../repository', () => ({ createNoteEvent: jest.fn(() => Promise.resolve('e1')) }));
jest.mock('../../../shared/auth/use-user-time-zone', () => ({
  useUserTimeZone: () => 'America/Sao_Paulo',
}));
const mockDb = {};
jest.mock('@powersync/react', () => ({ usePowerSync: () => mockDb }));

describe('useCaptureDate (scheduling rule 3)', () => {
  beforeEach(() => {
    jest.mocked(createNoteEvent).mockClear();
  });

  it('pre-fills the date from the text, and one tap undoes it for good', async () => {
    const { result } = await renderHook(() => useCaptureDate());
    await act(() => {
      result.current.readText('Dentista amanhã 15h');
    });
    expect(result.current.isPrefilled).toBe(true);
    expect(result.current.when?.allDay).toBe(false);
    await act(() => {
      result.current.clear();
    });
    await act(() => {
      result.current.readText('Dentista amanhã 15h, levar exames');
    });
    expect(result.current.when).toBeUndefined();
  });

  it('saves the date with the new note, and nothing without a date', async () => {
    const { result } = await renderHook(() => useCaptureDate());
    await act(async () => {
      await result.current.save('n1');
    });
    expect(createNoteEvent).not.toHaveBeenCalled();
    await act(() => {
      result.current.readText('sexta 9h');
    });
    await act(async () => {
      await result.current.save('n1');
    });
    expect(createNoteEvent).toHaveBeenCalledWith(
      mockDb,
      'n1',
      expect.objectContaining({ allDay: false }),
      expect.any(Date),
    );
  });
});
