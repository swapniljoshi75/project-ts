/**
 * One error type for the whole app. Services throw an AppError with a stable
 * `code`; screens show `message`, which is always safe to show to a person.
 * Codes match the API's (backend/src/http/errors.ts) plus app-only ones.
 */
export type AppErrorCode =
  | 'NETWORK'
  | 'INVALID_INPUT'
  | 'UNAUTHENTICATED'
  | 'INVALID_GOOGLE_TOKEN'
  | 'DEV_SIGN_IN_DISABLED'
  | 'USERNAME_TAKEN'
  | 'NOT_FOUND'
  | 'SIGN_IN_CANCELLED'
  | 'GOOGLE_UNAVAILABLE'
  | 'UNKNOWN';

const DEFAULT_MESSAGES: Record<AppErrorCode, string> = {
  NETWORK: 'We couldn’t reach touchstack. Check your connection and try again.',
  INVALID_INPUT: 'Please check the details and try again.',
  UNAUTHENTICATED: 'Please sign in again.',
  INVALID_GOOGLE_TOKEN: 'Google sign-in could not be verified. Please try again.',
  DEV_SIGN_IN_DISABLED: 'Sign-in isn’t available right now. Please try again later.',
  USERNAME_TAKEN: 'That username is taken.',
  NOT_FOUND: 'Not found.',
  SIGN_IN_CANCELLED: 'Sign-in was cancelled.',
  GOOGLE_UNAVAILABLE: 'Google sign-in isn’t available right now. Please try again later.',
  UNKNOWN: 'Something went wrong. Please try again.',
};

export class AppError extends Error {
  readonly code: AppErrorCode;
  /** Per-field messages from the API, keyed by field name. */
  readonly fields: Record<string, string>;

  constructor(code: AppErrorCode, message?: string, options?: { cause?: unknown; fields?: Record<string, string> }) {
    super(message ?? DEFAULT_MESSAGES[code]);
    this.name = 'AppError';
    this.code = code;
    this.fields = options?.fields ?? {};
    if (options?.cause !== undefined) (this as { cause?: unknown }).cause = options.cause;
  }
}

export function isAppError(error: unknown, code?: AppErrorCode): error is AppError {
  return error instanceof AppError && (code === undefined || error.code === code);
}

/** Turns anything thrown into an AppError, logging unexpected errors in development. */
export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (typeof __DEV__ !== 'undefined' && __DEV__) console.warn('[unexpected error]', error);
  return new AppError('UNKNOWN', undefined, { cause: error });
}

/** A message that is safe to show to the person. */
export function getErrorMessage(error: unknown): string {
  return toAppError(error).message;
}
