import { env } from '@/config/env';

/**
 * Waits like a network round trip would, so the mock backend exercises the
 * same loading states the real API will.
 */
export function simulateLatency(ms: number = env.mockLatencyMs): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  // A little jitter, so loading states don't all feel identical.
  const jitter = Math.round(ms * 0.25 * Math.random());
  return new Promise((resolve) => setTimeout(resolve, ms + jitter));
}
