import { usernameProblem } from './validation.js';

/** Letters and digits only, accents removed: "José-Luis" → "joseluis". */
const clean = (value: string | null | undefined) =>
  (value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

/**
 * Variations on a username the person typed that turned out to be taken:
 * separators, their initials, birth year and a few numbers. All valid.
 */
export function usernameVariants(
  typed: string,
  input: { firstName: string | null; lastName: string | null; dateOfBirth?: string | null },
  random: () => number = Math.random,
): string[] {
  const base = typed.toLowerCase().replace(/[^a-z0-9_]/g, '').replace(/^_+|_+$/g, '').slice(0, 24);
  if (!base) return [];
  const first = clean(input.firstName);
  const last = clean(input.lastName);
  const yy = input.dateOfBirth?.slice(2, 4) ?? '';
  const yyyy = input.dateOfBirth?.slice(0, 4) ?? '';
  const ideas = [
    yy ? `${base}${yy}` : '',
    `${base}_`,
    `${base}_${first || last ? (last || first)[0] : 'x'}`,
    yy ? `${base}_${yy}` : '',
    `the_${base}`,
    `${base}_wall`,
    `_${base}`,
    yyyy ? `${base}${yyyy}` : '',
    first && !base.includes(first) ? `${base}_${first}` : '',
    last && !base.includes(last) ? `${base}_${last}` : '',
  ];
  for (let i = 0; i < 6; i += 1) ideas.push(`${base}${Math.floor(10 + random() * 990)}`);
  const seen = new Set<string>([base]);
  return ideas
    .map((idea) => idea.slice(0, 30))
    .filter((idea) => idea && !usernameProblem(idea) && !seen.has(idea) && seen.add(idea));
}

/**
 * Username ideas from a person's name (and birth year), best first, all valid.
 * Availability is checked by the caller.
 */
export function usernameCandidates(input: { firstName: string | null; lastName: string | null; dateOfBirth?: string | null }, random: () => number = Math.random): string[] {
  const first = clean(input.firstName);
  const last = clean(input.lastName);
  const yy = input.dateOfBirth?.slice(2, 4) ?? '';
  const yyyy = input.dateOfBirth?.slice(0, 4) ?? '';
  const base = first || last || 'touchstack';
  const ideas = [
    first && last ? `${first}_${last}` : '',
    first && last ? `${first}${last}` : '',
    first && last ? `${first}_${last[0]}` : '',
    first && last ? `${first[0]}_${last}` : '',
    first && last ? `${last}_${first}` : '',
    yy ? `${base}${yy}` : '',
    first && last && yy ? `${first}_${last}${yy}` : '',
    yyyy ? `${base}${yyyy}` : '',
    base,
    `the_${base}`,
    `${base}_wall`,
  ];
  for (let i = 0; i < 6; i += 1) ideas.push(`${base}${Math.floor(10 + random() * 990)}`);
  const seen = new Set<string>();
  return ideas
    .map((idea) => idea.slice(0, 30).replace(/_$/, ''))
    .filter((idea) => idea && !usernameProblem(idea) && !seen.has(idea) && seen.add(idea));
}
