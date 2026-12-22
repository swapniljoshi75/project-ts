import { env } from '@/config/env';
import { AppError, type AppErrorCode } from './errors';

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  query?: Record<string, string>;
  token?: string | null;
  signal?: AbortSignal;
};

const KNOWN_CODES = new Set<AppErrorCode>(['INVALID_INPUT', 'UNAUTHENTICATED', 'INVALID_GOOGLE_TOKEN', 'DEV_SIGN_IN_DISABLED', 'USERNAME_TAKEN', 'NOT_FOUND']);
const TIMEOUT_MS = 15_000;

/** Sends a JSON request to the touchstack API and turns its errors into AppErrors. */
export async function apiRequest<T>(path: string, { method = 'GET', body, query, token, signal }: RequestOptions = {}): Promise<T> {
  const url = `${env.apiUrl}/v1${path}${query ? `?${new URLSearchParams(query).toString()}` : ''}`;
  // A plain AbortController and timer: AbortSignal.timeout/any aren't available in every React Native runtime.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort);
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new AppError('NETWORK', undefined, { cause: error });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
  if (response.status === 204) return undefined as T;
  const data = (await response.json().catch(() => null)) as { error?: { code?: string; message?: string; fields?: Record<string, string> } } | null;
  if (!response.ok) {
    const code = (data?.error?.code ?? '') as AppErrorCode;
    throw new AppError(KNOWN_CODES.has(code) ? code : response.status === 401 ? 'UNAUTHENTICATED' : 'UNKNOWN', data?.error?.message, {
      fields: data?.error?.fields,
    });
  }
  return data as T;
}
