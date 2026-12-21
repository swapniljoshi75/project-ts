/**
 * One error type for the whole app. Services throw an AppError with a stable
 * `code`; screens show `message`, which is always safe to show to a person.
 */
export type AppErrorCode =
  | 'NETWORK'
  | 'INVALID_INPUT'
  | 'INVALID_OTP'
  | 'OTP_EXPIRED'
  | 'OTP_TOO_MANY_ATTEMPTS'
  | 'OTP_RESEND_TOO_SOON'
  | 'USER_NOT_FOUND'
  | 'USERNAME_TAKEN'
  | 'MOBILE_TAKEN'
  | 'SESSION_EXPIRED'
  | 'NOT_AUTHENTICATED'
  | 'UNKNOWN';

const DEFAULT_MESSAGES: Record<AppErrorCode, string> = {
  NETWORK: 'We couldn’t reach the server. Check your connection and try again.',
  INVALID_INPUT: 'Please check the details and try again.',
  INVALID_OTP: 'That code isn’t right. Please check it and try again.',
  OTP_EXPIRED: 'This code has expired. Please request a new one.',
  OTP_TOO_MANY_ATTEMPTS: 'Too many incorrect attempts. Please request a new code.',
  OTP_RESEND_TOO_SOON: 'Please wait a moment before requesting another code.',
  USER_NOT_FOUND: 'We couldn’t find an account with that username.',
  USERNAME_TAKEN: 'That username is already taken.',
  MOBILE_TAKEN: 'An account already uses this mobile number.',
  SESSION_EXPIRED: 'Your session has expired. Please log in again.',
  NOT_AUTHENTICATED: 'Please log in to continue.',
  UNKNOWN: 'Something went wrong. Please try again.',
};

export class AppError extends Error {
  readonly code: AppErrorCode;

  constructor(code: AppErrorCode, message?: string, options?: { cause?: unknown }) {
    super(message ?? DEFAULT_MESSAGES[code]);
    this.name = 'AppError';
    this.code = code;
    if (options?.cause !== undefined) (this as { cause?: unknown }).cause = options.cause;
  }
}

export function isAppError(error: unknown, code?: AppErrorCode): error is AppError {
  return error instanceof AppError && (code === undefined || error.code === code);
}

/** Turns anything thrown into an AppError, logging unexpected errors in development. */
export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (__DEV__) console.warn('[unexpected error]', error);
  return new AppError('UNKNOWN', undefined, { cause: error });
}

/** A message that is safe to show to the person. */
export function getErrorMessage(error: unknown): string {
  return toAppError(error).message;
}
