import { z } from 'zod';
import { MIN_AGE_YEARS, OLDEST_BIRTH_YEAR, OTP_LENGTH, USERNAME_MAX, USERNAME_MIN } from '@/constants/app';
import { COUNTRIES, findCountry } from '@/constants/countries';
import { GENDERS } from '@/types/user';
import { ageOn, parseISODate, startOfToday } from '@/utils/date';

/**
 * Every validation rule in the app lives here, so screens, services and tests
 * agree on what is valid.
 */

// ---- Mobile number ----

export function validateMobileNumber(mobileNumber: string, countryCode: string): string | null {
  const country = findCountry(countryCode);
  if (!mobileNumber) return 'Enter your mobile number.';
  if (!/^\d+$/.test(mobileNumber)) return 'Use digits only.';
  if (mobileNumber.length < country.minLength || mobileNumber.length > country.maxLength) {
    return country.minLength === country.maxLength
      ? `Mobile numbers in ${country.name} have ${country.minLength} digits.`
      : `Mobile numbers in ${country.name} have ${country.minLength}–${country.maxLength} digits.`;
  }
  if (country.pattern && !country.pattern.test(mobileNumber)) return `That doesn’t look like a mobile number in ${country.name}.`;
  return null;
}

export const phoneSchema = z
  .object({
    countryCode: z.string().refine((code) => COUNTRIES.some((c) => c.code === code), 'Choose a country.'),
    mobileNumber: z.string(),
  })
  .superRefine((value, ctx) => {
    const message = validateMobileNumber(value.mobileNumber, value.countryCode);
    if (message) ctx.addIssue({ code: 'custom', path: ['mobileNumber'], message });
  });
export type PhoneForm = z.infer<typeof phoneSchema>;

// ---- Username (Instagram-style) ----

export const USERNAME_RULES = `${USERNAME_MIN}–${USERNAME_MAX} characters: letters, numbers, underscores and periods.`;

/** Returns why a username is invalid, or null. Expects an already normalised (lower-case) value. */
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

export const usernameSchema = z
  .string()
  .transform((value) => value.trim().replace(/^@/, '').toLowerCase())
  .superRefine((value, ctx) => {
    const message = validateUsername(value);
    if (message) ctx.addIssue({ code: 'custom', message });
  });

export const usernameLoginSchema = z.object({ username: usernameSchema });
export type UsernameLoginForm = z.input<typeof usernameLoginSchema>;

// ---- One-time code ----

export function validateOtp(code: string): string | null {
  if (!code) return 'Enter the code we sent you.';
  if (!/^\d+$/.test(code)) return 'The code contains digits only.';
  if (code.length !== OTP_LENGTH) return `Enter all ${OTP_LENGTH} digits.`;
  return null;
}

export const otpSchema = z.string().superRefine((value, ctx) => {
  const message = validateOtp(value);
  if (message) ctx.addIssue({ code: 'custom', message });
});

// ---- Profile ----

export const genderSchema = z.enum(GENDERS, { error: 'Choose an option.' });

/** Returns why a date of birth (YYYY-MM-DD) is invalid, or null. */
export function validateDateOfBirth(value: string, today: Date = startOfToday()): string | null {
  if (!value) return 'Choose your date of birth.';
  const date = parseISODate(value);
  if (!date) return 'Enter a valid date.';
  if (date.getTime() > today.getTime()) return 'Your date of birth can’t be in the future.';
  if (date.getFullYear() < OLDEST_BIRTH_YEAR) return 'Please check the year.';
  if (ageOn(date, today) < MIN_AGE_YEARS) return `You need to be at least ${MIN_AGE_YEARS} to use touchstack.`;
  return null;
}

export const dateOfBirthSchema = z.string().superRefine((value, ctx) => {
  const message = validateDateOfBirth(value);
  if (message) ctx.addIssue({ code: 'custom', message });
});

export const personalInfoSchema = z.object({
  gender: genderSchema,
  dateOfBirth: dateOfBirthSchema,
});
export type PersonalInfoForm = z.input<typeof personalInfoSchema>;

export const profileUpdateSchema = z.object({
  username: usernameSchema,
  gender: genderSchema,
  dateOfBirth: dateOfBirthSchema,
});
export type ProfileUpdateForm = z.input<typeof profileUpdateSchema>;
