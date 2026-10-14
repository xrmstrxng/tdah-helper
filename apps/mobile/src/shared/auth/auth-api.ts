import type { AuthSession, SignInRequest, SignUpRequest } from '@echodump/contracts';
import { requestJson } from '../api/request-json';

export interface AuthApi {
  signUp: (request: SignUpRequest) => Promise<AuthSession>;
  signIn: (request: SignInRequest) => Promise<AuthSession>;
  refresh: (sessionToken: string) => Promise<AuthSession>;
  signOut: (sessionToken: string) => Promise<void>;
}

export const authApi: AuthApi = {
  signUp: (body) => requestJson('/v1/auth/sign-up', { method: 'POST', body }),
  signIn: (body) => requestJson('/v1/auth/sign-in', { method: 'POST', body }),
  refresh: (sessionToken) =>
    requestJson('/v1/auth/refresh', { method: 'POST', body: { sessionToken } }),
  signOut: (sessionToken) =>
    requestJson('/v1/auth/sign-out', { method: 'POST', body: { sessionToken } }),
};
