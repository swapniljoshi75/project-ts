import { apiRequest } from '@/services/api/client';
import type { DetailsInput, ProfileInput, User } from '@/types/user';

const user = (r: { user: User }) => r.user;

export const profileApi = {
  me: (token: string) => apiRequest<{ user: User }>('/me', { token }).then(user),
  /** Sign-up step 1. */
  saveDetails: (token: string, details: DetailsInput) => apiRequest<{ user: User }>('/me/details', { method: 'PUT', body: details, token }).then(user),
  /** Sign-up step 2. */
  saveUsername: (token: string, username: string) => apiRequest<{ user: User }>('/me/username', { method: 'PUT', body: { username }, token }).then(user),
  /** Edit profile. */
  save: (token: string, profile: ProfileInput) => apiRequest<{ user: User }>('/me/profile', { method: 'PUT', body: profile, token }).then(user),
  usernameAvailability: (token: string, username: string, signal?: AbortSignal) =>
    apiRequest<{ username: string; available: boolean; reason: string | null }>('/usernames/availability', { query: { username }, token, signal }),
  /** Free usernames based on the person's name, best first. */
  usernameSuggestions: (token: string) => apiRequest<{ suggestions: string[] }>('/usernames/suggestions', { token }).then((r) => r.suggestions),
};
