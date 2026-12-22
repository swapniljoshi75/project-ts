export const GENDERS = ['male', 'female', 'other', 'prefer_not_to_say'] as const;
export type Gender = (typeof GENDERS)[number];

export const GENDER_LABELS: Record<Gender, string> = {
  male: 'Male',
  female: 'Female',
  other: 'Other',
  prefer_not_to_say: 'Prefer not to say',
};

/** The signed-in user, as the API returns it (backend/src/users/repository.ts). */
export type User = {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  /** Lower case, unique. Null until the profile is set up. */
  username: string | null;
  /** Calendar date, YYYY-MM-DD. */
  dateOfBirth: string | null;
  gender: Gender | null;
  avatarUrl: string | null;
  /** Sign-up step 1 done: name, date of birth and gender confirmed. */
  detailsConfirmed: boolean;
  /** Sign-up done: details confirmed and a username chosen. */
  isProfileComplete: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string;
};

/** Sign-up step 1: the details from Google, checked by the person. */
export type DetailsInput = {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: Gender;
};

/** Edit profile: everything at once. */
export type ProfileInput = DetailsInput & { username: string };
