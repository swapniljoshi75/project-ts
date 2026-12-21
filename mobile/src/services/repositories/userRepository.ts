import type { NewUserInput, PhoneNumber, ProfileUpdate, User } from '@/types/user';

/**
 * Everything the app needs to read and write user profiles. Screens and
 * stores depend on this interface only; the MVP uses MockUserRepository, and a
 * Supabase / PostgreSQL / REST implementation can replace it in
 * services/repositories/index.ts without touching the UI.
 *
 * Rules every implementation keeps:
 * - mobile numbers are unique (MOBILE_TAKEN), usernames are unique and
 *   case-insensitive (USERNAME_TAKEN);
 * - `create` is only called after OTP verification and onboarding;
 * - nothing here deletes users (logging out keeps the profile).
 */
export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByPhone(phone: PhoneNumber): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  isUsernameAvailable(username: string, options?: { excludeUserId?: string }): Promise<boolean>;
  create(input: NewUserInput): Promise<User>;
  update(id: string, changes: ProfileUpdate): Promise<User>;
  recordLogin(id: string): Promise<User>;
}
