import { env } from '@/config/env';
import { AppError } from './errors';

/**
 * A tiny JSON client for the real backend, used once EXPO_PUBLIC_API_MODE is
 * `remote`. The MVP talks to the on-device mock backend instead, so nothing
 * calls this yet; it is here so remote services have one place to send
 * requests from (base URL, auth header, error mapping).
 */
export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  accessToken?: string | null;
  signal?: AbortSignal;
};

export async function apiRequest<T>(path: string, { method = 'GET', body, accessToken, signal }: RequestOptions = {}): Promise<T> {
  if (!env.apiBaseUrl) throw new AppError('UNKNOWN', 'The API base URL is not configured (EXPO_PUBLIC_API_BASE_URL).');
  let response: Response;
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, {
      method,
      signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    throw new AppError('NETWORK', undefined, { cause: error });
  }
  if (response.status === 401) throw new AppError('SESSION_EXPIRED');
  if (!response.ok) throw new AppError('UNKNOWN', undefined, { cause: await response.text().catch(() => '') });
  return (response.status === 204 ? undefined : await response.json()) as T;
}
