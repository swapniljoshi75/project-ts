import { useEffect, useState } from 'react';
import { profileApi } from '@/features/profile/services/profileApi';
import { useAuthStore } from '@/store/auth.store';
import { normalizeUsername } from '@/utils/username';
import { validateUsername } from '@/validation/schemas';

export type Availability =
  | { status: 'idle' }
  | { status: 'invalid'; message: string }
  | { status: 'checking' }
  | { status: 'available' }
  | { status: 'unchanged' }
  | { status: 'taken' }
  | { status: 'error' };

const DEBOUNCE_MS = 400;

/**
 * Live username check while the person types: the rules first (instantly),
 * then availability from the API, debounced. `current` is the person's own
 * username when editing; keeping it is always fine.
 */
export function useUsernameAvailability(input: string, current?: string | null): Availability {
  const username = normalizeUsername(input);
  const token = useAuthStore((state) => state.token);
  const [state, setState] = useState<Availability>({ status: 'idle' });

  useEffect(() => {
    if (!username) return setState({ status: 'idle' });
    const invalid = validateUsername(username);
    if (invalid) return setState({ status: 'invalid', message: invalid });
    if (current && username === current) return setState({ status: 'unchanged' });
    if (!token) return setState({ status: 'idle' });

    const controller = new AbortController();
    setState({ status: 'checking' });
    const timer = setTimeout(async () => {
      try {
        const result = await profileApi.usernameAvailability(token, username, controller.signal);
        if (!controller.signal.aborted) setState(result.available ? { status: 'available' } : { status: 'taken' });
      } catch {
        if (!controller.signal.aborted) setState({ status: 'error' });
      }
    }, DEBOUNCE_MS);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [username, current, token]);

  return state;
}
