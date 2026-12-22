import { z } from 'zod';
import { MIN_AGE_YEARS, NAME_MAX, OLDEST_BIRTH_YEAR, USERNAME_MAX, USERNAME_MIN } from '@/constants/app';
import { GENDERS } from '@/types/user';
import { ageOn, parseISODate, startOfToday } from '@/utils/date';
import { normalizeUsername } from '@/utils/username';

/**
 * The profile rules, checked as people type. The API enforces the same rules
 * (backend/src/users/validation.ts); keep the two in step.
 */

export const USERNAME_RULES = `${USERNAME_MIN}–${USERNAME_MAX} characters: letters, numbers, underscores and periods.`;

/** Why a (lower-cased) username is not allowed, or null. Instagram-style rules. */
export function validateUsername(username: string): string | null {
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

/** Why a date of birth (YYYY-MM-DD) is not allowed, or null. */
export function validateDateOfBirth(value: string, today: Date = startOfToday()): string | null {
  if (!value) return 'Choose your date of birth.';
  const date = parseISODate(value);
  if (!date) return 'Enter a valid date.';
  if (date.getTime() > today.getTime()) return 'Your date of birth can’t be in the future.';
  if (date.getFullYear() < OLDEST_BIRTH_YEAR) return 'Please check the year.';
  if (ageOn(date, today) < MIN_AGE_YEARS) return `You need to be at least ${MIN_AGE_YEARS} to use touchstack.`;
  return null;
}

const nameField = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Enter your ${label}.`)
    .max(NAME_MAX, `Use at most ${NAME_MAX} characters.`);

const usernameField = z
  .string()
  .transform(normalizeUsername)
  .superRefine((value, ctx) => {
    const message = validateUsername(value);
    if (message) ctx.addIssue({ code: 'custom', message });
  });

/** Sign-up step 1 (and part of edit profile): name, date of birth, gender. */
export const detailsSchema = z.object({
  firstName: nameField('first name'),
  lastName: nameField('last name'),
  dateOfBirth: z.string().superRefine((value, ctx) => {
    const message = validateDateOfBirth(value);
    if (message) ctx.addIssue({ code: 'custom', message });
  }),
  gender: z.enum(GENDERS, { error: 'Choose an option.' }),
});

/** Sign-up step 2. */
export const usernameSchema = z.object({ username: usernameField });

/** Edit profile: everything. */
export const profileSchema = detailsSchema.extend({ username: usernameField });

/** What the form holds while editing (gender may still be unset). */
export type ProfileFormValues = Omit<z.input<typeof profileSchema>, 'gender'> & { gender: z.input<typeof profileSchema>['gender'] | null };
export type ProfileFormOutput = z.output<typeof profileSchema>;
