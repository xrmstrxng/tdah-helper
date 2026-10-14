import type { SignUpRequest } from '@echodump/contracts';
import { act, renderHook } from '@testing-library/react-native';
import i18next from 'i18next';
import { initI18n } from '../../../i18n/i18n';
import { ApiError } from '../../../shared/api/api-error';
import { useSignUpForm } from './use-sign-up-form';

jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageTag: 'pt-BR' }],
  getCalendars: () => [{ timeZone: 'Europe/Lisbon' }],
}));

function fakeSession() {
  return { signUp: jest.fn((_request: SignUpRequest) => Promise.resolve()) };
}

describe('useSignUpForm', () => {
  beforeAll(async () => {
    initI18n();
    await i18next.changeLanguage('pt-BR');
  });

  it('sends the device timezone and the app language', async () => {
    const session = fakeSession();
    const { result } = await renderHook(() => useSignUpForm(session));
    await act(() => {
      result.current.setName('Ana');
      result.current.setEmail('ana@example.com');
      result.current.setPassword('correct horse');
      result.current.setConfirmPassword('correct horse');
    });
    await act(() => result.current.submit());
    expect(session.signUp).toHaveBeenCalledWith({
      name: 'Ana',
      email: 'ana@example.com',
      password: 'correct horse',
      timezone: 'Europe/Lisbon',
      locale: 'pt-BR',
    });
  });

  it('asks for a name', async () => {
    const session = fakeSession();
    const { result } = await renderHook(() => useSignUpForm(session));
    await act(() => {
      result.current.setEmail('ana@example.com');
      result.current.setPassword('correct horse');
      result.current.setConfirmPassword('correct horse');
    });
    await act(() => result.current.submit());
    expect(result.current.fieldErrors).toEqual({ name: 'Digite seu nome' });
    expect(session.signUp).not.toHaveBeenCalled();
  });

  it('asks for at least 8 characters of password', async () => {
    const session = fakeSession();
    const { result } = await renderHook(() => useSignUpForm(session));
    await act(() => {
      result.current.setName('Ana');
      result.current.setEmail('ana@example.com');
      result.current.setPassword('short');
      result.current.setConfirmPassword('short');
    });
    await act(() => result.current.submit());
    expect(result.current.fieldErrors).toEqual({ password: 'Use pelo menos 8 caracteres' });
    expect(session.signUp).not.toHaveBeenCalled();
  });

  it('asks to type the same password twice', async () => {
    const session = fakeSession();
    const { result } = await renderHook(() => useSignUpForm(session));
    await act(() => {
      result.current.setName('Ana');
      result.current.setEmail('ana@example.com');
      result.current.setPassword('correct horse');
      result.current.setConfirmPassword('correct hors');
    });
    await act(() => result.current.submit());
    expect(result.current.fieldErrors).toEqual({ confirmPassword: 'As senhas não são iguais' });
    expect(session.signUp).not.toHaveBeenCalled();
  });

  it('says the email is taken', async () => {
    const session = fakeSession();
    session.signUp.mockRejectedValueOnce(new ApiError('EMAIL_TAKEN', 409));
    const { result } = await renderHook(() => useSignUpForm(session));
    await act(() => {
      result.current.setName('Ana');
      result.current.setEmail('ana@example.com');
      result.current.setPassword('correct horse');
      result.current.setConfirmPassword('correct horse');
    });
    await act(() => result.current.submit());
    expect(result.current.formError).toBe('Já existe uma conta com este email.');
  });
});
