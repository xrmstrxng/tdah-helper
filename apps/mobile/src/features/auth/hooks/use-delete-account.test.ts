import { act, renderHook } from '@testing-library/react-native';
import i18next from 'i18next';
import { initI18n } from '../../../i18n/i18n';
import { ApiError } from '../../../shared/api/api-error';
import { useDeleteAccount } from './use-delete-account';

function fakeSession() {
  return { deleteAccount: jest.fn((_password: string) => Promise.resolve()) };
}

describe('useDeleteAccount', () => {
  beforeAll(() => {
    initI18n();
  });

  beforeEach(async () => {
    await i18next.changeLanguage('en');
  });

  it('asks for the password before calling the API', async () => {
    const session = fakeSession();
    const { result } = await renderHook(() => useDeleteAccount(session));
    await act(() => result.current.run());
    expect(result.current.error).toBe('Enter your password');
    expect(session.deleteAccount).not.toHaveBeenCalled();
  });

  it('deletes with the typed password', async () => {
    const session = fakeSession();
    const { result } = await renderHook(() => useDeleteAccount(session));
    await act(() => {
      result.current.setPassword('correct horse');
    });
    await act(() => result.current.run());
    expect(session.deleteAccount).toHaveBeenCalledWith('correct horse');
    expect(result.current.error).toBeUndefined();
  });

  it('shows the translated refusal and stays', async () => {
    const session = fakeSession();
    session.deleteAccount.mockRejectedValueOnce(new ApiError('INVALID_CREDENTIALS', 401));
    const { result } = await renderHook(() => useDeleteAccount(session));
    await act(() => {
      result.current.setPassword('wrong');
    });
    await act(() => result.current.run());
    expect(result.current.error).toBe('Email or password is not right.');
    expect(result.current.isDeleting).toBe(false);
  });
});
