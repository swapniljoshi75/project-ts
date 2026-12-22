import type { Gender } from '../users/repository.js';

/** Birthday and gender from the person's Google profile, when they shared them. */
export type GoogleExtras = { dateOfBirth: string | null; gender: Gender | null };
export type GoogleExtrasFetcher = (accessToken: string, googleUserId: string) => Promise<GoogleExtras>;

type PeopleResponse = {
  resourceName?: string;
  birthdays?: { date?: { year?: number; month?: number; day?: number }; metadata?: { primary?: boolean } }[];
  genders?: { value?: string; metadata?: { primary?: boolean } }[];
};

const NONE: GoogleExtras = { dateOfBirth: null, gender: null };

const GENDERS: Record<string, Gender> = { male: 'male', female: 'female' };

/**
 * Reads birthday and gender from the Google People API with the access token
 * the app got at sign-in (scopes user.birthday.read and user.gender.read).
 * Only used to pre-fill the form; any failure just means nothing to pre-fill.
 * The token must belong to the same Google account as the verified ID token.
 */
export const fetchGoogleExtras: GoogleExtrasFetcher = async (accessToken, googleUserId) => {
  try {
    const response = await fetch('https://people.googleapis.com/v1/people/me?personFields=birthdays,genders', {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return NONE;
    const person = (await response.json()) as PeopleResponse;
    if (person.resourceName !== `people/${googleUserId}`) return NONE;

    const birthdays = person.birthdays ?? [];
    const full = [...birthdays].sort((a, b) => Number(!!b.metadata?.primary) - Number(!!a.metadata?.primary)).find((b) => b.date?.year && b.date.month && b.date.day);
    const date = full?.date;
    const dateOfBirth = date ? `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}` : null;

    const genders = person.genders ?? [];
    const value = (genders.find((g) => g.metadata?.primary) ?? genders[0])?.value?.toLowerCase();
    const gender = value ? (GENDERS[value] ?? (value === 'unspecified' ? null : 'other')) : null;
    return { dateOfBirth, gender };
  } catch {
    return NONE;
  }
};
