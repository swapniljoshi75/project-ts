import { USERNAME_MAX } from '@/constants/app';
import type { UserRepository } from '@/services/repositories/userRepository';
import { validateUsername } from '@/validation/schemas';

/** A few free alternatives for a taken username, Instagram-style. */
export async function suggestUsernames(base: string, users: UserRepository, count = 3): Promise<string[]> {
  const stem = base.replace(/[._]+$/, '').slice(0, USERNAME_MAX - 4);
  const year = new Date().getFullYear() % 100;
  const candidates = [
    `${stem}_`,
    `${stem}.${year}`,
    `the.${stem}`,
    `${stem}_${Math.floor(10 + Math.random() * 89)}`,
    `${stem}.wall`,
    `${stem}${Math.floor(100 + Math.random() * 899)}`,
  ].filter((name, i, all) => all.indexOf(name) === i && !validateUsername(name));

  // Check them all at once, so the suggestions appear without a long wait.
  const available = await Promise.all(candidates.map((name) => users.isUsernameAvailable(name)));
  return candidates.filter((_, i) => available[i]).slice(0, count);
}
