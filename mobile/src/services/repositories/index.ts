import { env } from '@/config/env';
import { MockUserRepository } from './mockUserRepository';
import type { UserRepository } from './userRepository';

export type { UserRepository } from './userRepository';

function createUserRepository(): UserRepository {
  if (env.apiMode === 'remote') {
    // Plug the real implementation in here (e.g. new SupabaseUserRepository()).
    throw new Error('The remote user repository is not implemented yet. Set EXPO_PUBLIC_API_MODE=mock.');
  }
  return new MockUserRepository();
}

/** The app-wide user repository. */
export const userRepository: UserRepository = createUserRepository();
