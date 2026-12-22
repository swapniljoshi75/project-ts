export const GENDERS = ['male', 'female', 'other', 'prefer_not_to_say'] as const;
export type Gender = (typeof GENDERS)[number];

export const GENDER_LABELS: Record<Gender, string> = {
  male: 'Male',
  female: 'Female',
  other: 'Other',
  prefer_not_to_say: 'Prefer not to say',
};

/** The signed-in user, as the API returns it (server/src/users/repository.ts). */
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
  isProfileComplete: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string;
};

/** The profile form: sent to finish sign-up and to edit the profile. */
export type ProfileInput = {
  username: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: Gender;
};
