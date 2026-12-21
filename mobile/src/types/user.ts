export const GENDERS = ['male', 'female', 'other', 'prefer_not_to_say'] as const;
export type Gender = (typeof GENDERS)[number];

export const GENDER_LABELS: Record<Gender, string> = {
  male: 'Male',
  female: 'Female',
  other: 'Other',
  prefer_not_to_say: 'Prefer not to say',
};

/**
 * A person's profile. Authentication data (tokens, sessions) is kept apart
 * from this, in the session store (see features/auth/types).
 */
export type User = {
  id: string;
  /** National number, digits only, without the country dial code. */
  mobileNumber: string;
  /** ISO country code, e.g. "IN". */
  countryCode: string;
  /** Lower-case, unique, used to log in. */
  username: string;
  gender: Gender;
  /** Calendar date, YYYY-MM-DD. */
  dateOfBirth: string;
  profileImage: string | null;
  isProfileCompleted: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string;
};

export type PhoneNumber = {
  countryCode: string;
  mobileNumber: string;
};

export type NewUserInput = PhoneNumber & {
  username: string;
  gender: Gender;
  dateOfBirth: string;
};

export type ProfileUpdate = Partial<Pick<User, 'username' | 'gender' | 'dateOfBirth' | 'profileImage'>>;
