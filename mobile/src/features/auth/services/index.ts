import { env } from '@/config/env';
import { userRepository } from '@/services/repositories';
import type { AuthService } from '../types';
import { MockAuthService } from './mockAuthService';

export { sessionService } from './sessionService';

function createAuthService(): AuthService {
  if (env.apiMode === 'remote') {
    // Plug the real OTP provider in here; it must implement AuthService.
    throw new Error('The remote auth service is not implemented yet. Set EXPO_PUBLIC_API_MODE=mock.');
  }
  return new MockAuthService(userRepository);
}

export const authService: AuthService = createAuthService();
