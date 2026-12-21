/**
 * Environment configuration, read from EXPO_PUBLIC_* variables (see .env.example).
 * Expo inlines these at build time; nothing secret may go in them.
 */
type ApiMode = 'mock' | 'remote';

function readNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

const apiMode: ApiMode = process.env.EXPO_PUBLIC_API_MODE === 'remote' ? 'remote' : 'mock';

export const env = {
  /** `mock` uses the on-device mock backend; `remote` is reserved for the real API. */
  apiMode,
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? '',
  /** Simulated network latency for the mock backend, in milliseconds. */
  mockLatencyMs: process.env.NODE_ENV === 'test' ? 0 : readNumber(process.env.EXPO_PUBLIC_MOCK_LATENCY_MS, 600),
  isDev: typeof __DEV__ !== 'undefined' ? __DEV__ : process.env.NODE_ENV !== 'production',
} as const;
