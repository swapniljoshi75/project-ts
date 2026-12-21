import { validateDateOfBirth, validateMobileNumber, validateOtp, validateUsername } from '@/validation/schemas';
import { normalizeMobileNumber } from '@/utils/phone';

describe('OTP validation', () => {
  it('accepts exactly six digits', () => {
    expect(validateOtp('123456')).toBeNull();
  });
  it.each(['', '12345', '1234567', '12a456', '12 456'])('rejects %p', (code) => {
    expect(validateOtp(code)).not.toBeNull();
  });
});

describe('username validation', () => {
  it.each(['swapnil', 'swapnil.joshi', 'swap_nil_75', 'a.b_c', 'abc'])('accepts %p', (name) => {
    expect(validateUsername(name)).toBeNull();
  });

  it.each([
    ['', 'Choose a username.'],
    ['ab', 'at least 3'],
    ['a'.repeat(31), 'at most 30'],
    ['swap nil', 'spaces'],
    ['swap-nil', 'Only letters'],
    ['Swapnil', 'Only letters'], // must already be lower case
    ['.swapnil', 'start or end'],
    ['swapnil.', 'start or end'],
    ['swap..nil', 'two periods'],
    ['12345', 'at least one letter'],
  ])('rejects %p', (name, message) => {
    expect(validateUsername(name)).toContain(message);
  });
});

describe('mobile number validation', () => {
  it('accepts a valid Indian mobile number', () => {
    expect(validateMobileNumber('9876543210', 'IN')).toBeNull();
  });
  it.each(['', '98765', '98765432101', '1234567890', '98765abcde'])('rejects %p for India', (number) => {
    expect(validateMobileNumber(number, 'IN')).not.toBeNull();
  });
  it('uses the selected country’s rules', () => {
    expect(validateMobileNumber('2025550123', 'US')).toBeNull();
    expect(validateMobileNumber('9876543210', 'GB')).not.toBeNull();
  });
  it('normalises pasted numbers', () => {
    expect(normalizeMobileNumber('+91 98765-43210', 'IN')).toBe('9876543210');
    expect(normalizeMobileNumber('09876543210', 'IN')).toBe('9876543210');
  });
});

describe('date of birth validation', () => {
  const today = new Date(2026, 11, 21);
  it('accepts a past date for someone old enough', () => {
    expect(validateDateOfBirth('1995-06-14', today)).toBeNull();
  });
  it('rejects future dates', () => {
    expect(validateDateOfBirth('2027-01-01', today)).toContain('future');
  });
  it('rejects impossible dates and under-age birthdays', () => {
    expect(validateDateOfBirth('1995-02-30', today)).not.toBeNull();
    expect(validateDateOfBirth('2020-01-01', today)).toContain('at least');
  });
});
