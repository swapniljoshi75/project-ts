/** Usernames are case-insensitive: stored and compared in lower case, without surrounding spaces. */
export function normalizeUsername(input: string): string {
  return input.trim().replace(/^@/, '').toLowerCase();
}
