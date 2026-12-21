import { findCountry } from '@/constants/countries';
import type { PhoneNumber } from '@/types/user';

/** Keeps digits only, and drops a leading 0 or the country's own dial code if pasted in. */
export function normalizeMobileNumber(input: string, countryCode: string): string {
  let digits = input.replace(/\D/g, '');
  const dial = findCountry(countryCode).dialCode.replace('+', '');
  if (digits.length > findCountry(countryCode).maxLength && digits.startsWith(dial)) digits = digits.slice(dial.length);
  if (digits.length > findCountry(countryCode).maxLength && digits.startsWith('0')) digits = digits.slice(1);
  return digits;
}

/** "+91 98765 43210". */
export function formatPhone({ countryCode, mobileNumber }: PhoneNumber): string {
  const { dialCode } = findCountry(countryCode);
  const n = mobileNumber;
  const grouped = n.length === 10 ? `${n.slice(0, 5)} ${n.slice(5)}` : n.replace(/(\d{3})(?=\d)/g, '$1 ');
  return `${dialCode} ${grouped}`;
}

/** "+91 •••••• 3210": shown on the OTP screen, never the whole number. */
export function maskPhone({ countryCode, mobileNumber }: PhoneNumber): string {
  const { dialCode } = findCountry(countryCode);
  const visible = mobileNumber.slice(-4);
  return `${dialCode} ${'•'.repeat(Math.max(0, mobileNumber.length - 4))} ${visible}`;
}

/** Stable key for a phone number, used for uniqueness checks. */
export function phoneKey({ countryCode, mobileNumber }: PhoneNumber): string {
  return `${findCountry(countryCode).dialCode}${mobileNumber}`;
}
