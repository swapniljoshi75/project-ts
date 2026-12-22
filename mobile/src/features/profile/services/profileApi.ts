import { apiRequest } from '@/services/api/client';
import type { ProfileInput, User } from '@/types/user';

export const profileApi = {
  me: (token: string) => apiRequest<{ user: User }>('/me', { token }).then((r) => r.user),
  save: (token: string, profile: ProfileInput) => apiRequest<{ user: User }>('/me/profile', { method: 'PUT', body: profile, token }).then((r) => r.user),
  usernameAvailability: (token: string, username: string, signal?: AbortSignal) =>
    apiRequest<{ username: string; available: boolean; reason: string | null }>('/usernames/availability', { query: { username }, token, signal }),
};
