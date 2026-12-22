import { usernameProblem } from './validation.js';

/** Letters and digits only, accents removed: "José-Luis" → "joseluis". */
const clean = (value: string | null | undefined) =>
  (value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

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
    first && last ? `${first}.${last}` : '',
    first && last ? `${first}${last}` : '',
    first && last ? `${first}_${last}` : '',
    first && last ? `${first}.${last[0]}` : '',
    first && last ? `${first[0]}.${last}` : '',
    first && last ? `${last}.${first}` : '',
    yy ? `${base}${yy}` : '',
    first && last && yy ? `${first}.${last}${yy}` : '',
    yyyy ? `${base}${yyyy}` : '',
    base,
    `the.${base}`,
    `${base}.wall`,
  ];
  for (let i = 0; i < 6; i += 1) ideas.push(`${base}${Math.floor(10 + random() * 990)}`);
  const seen = new Set<string>();
  return ideas
    .map((idea) => idea.slice(0, 30).replace(/\.$/, ''))
    .filter((idea) => idea && !usernameProblem(idea) && !seen.has(idea) && seen.add(idea));
}
