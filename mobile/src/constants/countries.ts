export type Country = {
  /** ISO 3166-1 alpha-2 code. */
  code: string;
  name: string;
  dialCode: string;
  flag: string;
  /** Allowed national number lengths (digits after the dial code). */
  minLength: number;
  maxLength: number;
  /** Optional stricter rule for the national number. */
  pattern?: RegExp;
};

export const COUNTRIES: Country[] = [
  { code: 'IN', name: 'India', dialCode: '+91', flag: '🇮🇳', minLength: 10, maxLength: 10, pattern: /^[6-9]\d{9}$/ },
  { code: 'US', name: 'United States', dialCode: '+1', flag: '🇺🇸', minLength: 10, maxLength: 10, pattern: /^[2-9]\d{9}$/ },
  { code: 'CA', name: 'Canada', dialCode: '+1', flag: '🇨🇦', minLength: 10, maxLength: 10, pattern: /^[2-9]\d{9}$/ },
  { code: 'GB', name: 'United Kingdom', dialCode: '+44', flag: '🇬🇧', minLength: 10, maxLength: 10, pattern: /^7\d{9}$/ },
  { code: 'AE', name: 'United Arab Emirates', dialCode: '+971', flag: '🇦🇪', minLength: 9, maxLength: 9, pattern: /^5\d{8}$/ },
  { code: 'SG', name: 'Singapore', dialCode: '+65', flag: '🇸🇬', minLength: 8, maxLength: 8, pattern: /^[89]\d{7}$/ },
  { code: 'AU', name: 'Australia', dialCode: '+61', flag: '🇦🇺', minLength: 9, maxLength: 9, pattern: /^4\d{8}$/ },
  { code: 'DE', name: 'Germany', dialCode: '+49', flag: '🇩🇪', minLength: 10, maxLength: 11 },
  { code: 'FR', name: 'France', dialCode: '+33', flag: '🇫🇷', minLength: 9, maxLength: 9, pattern: /^[67]\d{8}$/ },
  { code: 'NP', name: 'Nepal', dialCode: '+977', flag: '🇳🇵', minLength: 10, maxLength: 10 },
  { code: 'BD', name: 'Bangladesh', dialCode: '+880', flag: '🇧🇩', minLength: 10, maxLength: 10 },
  { code: 'LK', name: 'Sri Lanka', dialCode: '+94', flag: '🇱🇰', minLength: 9, maxLength: 9 },
];

export const DEFAULT_COUNTRY: Country = COUNTRIES[0]!;

export function findCountry(code: string): Country {
  return COUNTRIES.find((country) => country.code === code) ?? DEFAULT_COUNTRY;
}
