import { apiRequest } from '@/services/api/client';
import type { User } from '@/types/user';

export type SignInResult = { token: string; user: User; isNew: boolean };

/** The API's sign-in endpoints. */
export const authApi = {
  signInWithGoogle: (idToken: string) => apiRequest<SignInResult>('/auth/google', { method: 'POST', body: { idToken } }),
  /** Development builds only, while Google is not set up (the API refuses it in production). */
  signInForDevelopment: (body: { email: string; firstName?: string; lastName?: string }) =>
    apiRequest<SignInResult>('/auth/dev', { method: 'POST', body }),
  signOut: (token: string) => apiRequest<void>('/auth/logout', { method: 'POST', token }),
};
