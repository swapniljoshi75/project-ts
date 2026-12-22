import { profileSchema, validateDateOfBirth, validateUsername } from '@/validation/schemas';

describe('username rules (Instagram-style)', () => {
  it.each(['asha', 'asha.rao', 'asha_rao_95', 'a.b_c'])('allows %s', (name) => {
    expect(validateUsername(name)).toBeNull();
  });

  it.each([
    ['', 'Choose a username.'],
    ['ab', 'at least 3'],
    ['a'.repeat(31), 'at most 30'],
    ['asha rao', 'spaces'],
    ['asha-rao', 'Only letters'],
    ['.asha', 'start or end'],
    ['asha.', 'start or end'],
    ['as..ha', 'two periods'],
    ['1234', 'at least one letter'],
  ])('rejects "%s"', (name, message) => {
    expect(validateUsername(name)).toContain(message);
  });
});

describe('date of birth', () => {
  const today = new Date(2026, 11, 22);
  it('accepts an adult', () => expect(validateDateOfBirth('1995-04-12', today)).toBeNull());
  it('rejects the future', () => expect(validateDateOfBirth('2027-01-01', today)).toContain('future'));
  it('rejects under 13', () => expect(validateDateOfBirth('2015-01-01', today)).toContain('13'));
  it('rejects impossible dates', () => expect(validateDateOfBirth('2001-02-30', today)).toBe('Enter a valid date.'));
});

describe('profile form', () => {
  const valid = { username: ' @Asha.Rao ', firstName: ' Asha ', lastName: 'Rao', dateOfBirth: '1995-04-12', gender: 'female' };

  it('normalises the username and trims names', () => {
    expect(profileSchema.parse(valid)).toEqual({ ...valid, username: 'asha.rao', firstName: 'Asha' });
  });

  it('needs every field', () => {
    const result = profileSchema.safeParse({ username: '', firstName: '', lastName: '', dateOfBirth: '', gender: null });
    expect(result.success).toBe(false);
    const fields = new Set(result.error?.issues.map((issue) => issue.path[0]));
    expect(fields).toEqual(new Set(['username', 'firstName', 'lastName', 'dateOfBirth', 'gender']));
  });
});
