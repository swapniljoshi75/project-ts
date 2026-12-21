import { useEffect, useState } from 'react';
import { userRepository } from '@/services/repositories';
import { normalizeUsername } from '@/utils/username';
import { validateUsername } from '@/validation/schemas';
import { suggestUsernames } from '../services/usernameSuggestions';

export type Availability =
  | { status: 'idle' }
  | { status: 'invalid'; message: string }
  | { status: 'checking' }
  | { status: 'available' }
  | { status: 'unchanged' }
  | { status: 'taken'; suggestions: string[] }
  | { status: 'error' };

const DEBOUNCE_MS = 400;

/**
 * Live username check while the person types: rules first (instantly), then
 * availability against the user repository, debounced. `current` is the
 * person's own username when editing a profile; keeping it is always fine.
 */
export function useUsernameAvailability(input: string, options: { current?: string; excludeUserId?: string } = {}): Availability {
  const username = normalizeUsername(input);
  const [state, setState] = useState<Availability>({ status: 'idle' });
  const { current, excludeUserId } = options;

  useEffect(() => {
    if (!username) {
      setState({ status: 'idle' });
      return undefined;
    }
    const invalid = validateUsername(username);
    if (invalid) {
      setState({ status: 'invalid', message: invalid });
      return undefined;
    }
    if (current && username === current) {
      setState({ status: 'unchanged' });
      return undefined;
    }
    let cancelled = false;
    setState({ status: 'checking' });
    const timer = setTimeout(async () => {
      try {
        const free = await userRepository.isUsernameAvailable(username, { excludeUserId });
        if (cancelled) return;
        if (free) {
          setState({ status: 'available' });
          return;
        }
        const suggestions = await suggestUsernames(username, userRepository);
        if (!cancelled) setState({ status: 'taken', suggestions });
      } catch {
        if (!cancelled) setState({ status: 'error' });
      }
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [username, current, excludeUserId]);

  return state;
}
