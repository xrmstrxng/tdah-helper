import type { SignInRequest } from '@echodump/contracts';
import { act, renderHook } from '@testing-library/react-native';
import i18next from 'i18next';
import { initI18n } from '../../../i18n/i18n';
import { ApiError, NETWORK_ERROR } from '../../../shared/api/api-error';
import { useSignInForm } from './use-sign-in-form';

function fakeSession() {
  return { signIn: jest.fn((_request: SignInRequest) => Promise.resolve()) };
}

async function renderForm(session = fakeSession()) {
  const { result } = await renderHook(() => useSignInForm(session));
  return { result, session };
}

describe('useSignInForm', () => {
  beforeAll(() => {
    initI18n();
  });

  beforeEach(async () => {
    await i18next.changeLanguage('en');
  });

  it('shows translated field errors and does not call the API', async () => {
    const { result, session } = await renderForm();
    await act(() => {
      result.current.setEmail('not-an-email');
    });
    await act(() => result.current.submit());
    expect(result.current.fieldErrors).toEqual({
      email: 'Enter an email like name@example.com',
      password: 'Enter your password',
    });
    expect(session.signIn).not.toHaveBeenCalled();
  });

  it('signs in with a trimmed, lowercased email', async () => {
    const { result, session } = await renderForm();
    await act(() => {
      result.current.setEmail('  Ana@Example.com ');
      result.current.setPassword('correct horse');
    });
    await act(() => result.current.submit());
    expect(session.signIn).toHaveBeenCalledWith({
      email: 'ana@example.com',
      password: 'correct horse',
    });
    expect(result.current.formError).toBeUndefined();
  });

  it('translates the API error code, never the server text', async () => {
    const session = fakeSession();
    session.signIn.mockRejectedValueOnce(new ApiError('INVALID_CREDENTIALS', 401));
    const { result } = await renderForm(session);
    await act(() => {
      result.current.setEmail('ana@example.com');
      result.current.setPassword('wrong');
    });
    await act(() => result.current.submit());
    expect(result.current.formError).toBe('Email or password is not right.');
    expect(result.current.isSubmitting).toBe(false);
  });

  it('explains a network failure in Portuguese', async () => {
    await i18next.changeLanguage('pt-BR');
    const session = fakeSession();
    session.signIn.mockRejectedValueOnce(new ApiError(NETWORK_ERROR));
    const { result } = await renderForm(session);
    await act(() => {
      result.current.setEmail('ana@example.com');
      result.current.setPassword('whatever');
    });
    await act(() => result.current.submit());
    expect(result.current.formError).toBe(
      'Não foi possível falar com o servidor. Confira sua conexão e tente de novo.',
    );
  });
});
