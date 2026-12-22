import { z } from 'zod';

/**
 * Profile rules. The app checks the same rules (mobile/src/validation/schemas.ts)
 * so people see problems as they type; the server is the one that enforces them.
 */
export const USERNAME_MIN = 3;
export const USERNAME_MAX = 30;
export const MIN_AGE_YEARS = 13;
export const GENDERS = ['male', 'female', 'other', 'prefer_not_to_say'] as const;

/** Why a (lower-cased) username is not allowed, or null. Instagram-style rules. */
export function usernameProblem(username: string): string | null {
  if (!username) return 'Choose a username.';
  if (/\s/.test(username)) return 'Usernames can’t contain spaces.';
  if (!/^[a-z0-9._]+$/.test(username)) return 'Only letters, numbers, underscores and periods are allowed.';
  if (username.length < USERNAME_MIN) return `Use at least ${USERNAME_MIN} characters.`;
  if (username.length > USERNAME_MAX) return `Use at most ${USERNAME_MAX} characters.`;
  if (username.startsWith('.') || username.endsWith('.')) return 'Usernames can’t start or end with a period.';
  if (username.includes('..')) return 'Usernames can’t have two periods in a row.';
  if (/^[0-9._]+$/.test(username)) return 'Include at least one letter.';
  return null;
}

export const normalizeUsername = (value: string) => value.trim().replace(/^@/, '').toLowerCase();

const username = z
  .string()
  .transform(normalizeUsername)
  .superRefine((value, ctx) => {
    const problem = usernameProblem(value);
    if (problem) ctx.addIssue({ code: 'custom', message: problem });
  });

const name = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Enter your ${label}.`)
    .max(50, `Your ${label} can be at most 50 characters.`);

/** Age in whole years on `today` for a YYYY-MM-DD birth date. */
export function ageOn(birth: string, today: Date): number {
  const [y, m, d] = birth.split('-').map(Number) as [number, number, number];
  let age = today.getUTCFullYear() - y;
  if (today.getUTCMonth() + 1 < m || (today.getUTCMonth() + 1 === m && today.getUTCDate() < d)) age -= 1;
  return age;
}

const dateOfBirth = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the format YYYY-MM-DD.')
  .superRefine((value, ctx) => {
    const date = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
      ctx.addIssue({ code: 'custom', message: 'Enter a valid date.' });
      return;
    }
    const today = new Date();
    if (date.getTime() > today.getTime()) ctx.addIssue({ code: 'custom', message: 'Your date of birth can’t be in the future.' });
    else if (date.getUTCFullYear() < 1900) ctx.addIssue({ code: 'custom', message: 'Please check the year.' });
    else if (ageOn(value, today) < MIN_AGE_YEARS) ctx.addIssue({ code: 'custom', message: `You need to be at least ${MIN_AGE_YEARS} to use touchstack.` });
  });

/** Sign-up step 1: the details Google shared, checked and edited by the person. */
export const detailsSchema = z.object({
  firstName: name('first name'),
  lastName: name('last name'),
  dateOfBirth,
  gender: z.enum(GENDERS, { error: 'Choose an option.' }),
});
export type DetailsInput = z.output<typeof detailsSchema>;

/** Sign-up step 2: the username. */
export const usernameBodySchema = z.object({ username });

/** Edit profile: everything at once. */
export const profileSchema = detailsSchema.extend({ username });
export type ProfileInput = z.output<typeof profileSchema>;

export const usernameQuerySchema = z.object({ username: z.string() });
