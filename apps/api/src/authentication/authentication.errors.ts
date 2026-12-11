export type AuthenticationErrorCode =
  | 'ACCESS_TOKEN_EXPIRED'
  | 'ACCOUNT_DISABLED'
  | 'AUTHENTICATION_REQUIRED'
  | 'AUTH_RATE_LIMITED'
  | 'ADMIN_ACCESS_REQUIRED'
  | 'AUTH_FLOW_INVALID'
  | 'CSRF_VALIDATION_FAILED'
  | 'INSUFFICIENT_PERMISSION'
  | 'INVALID_ACCESS_TOKEN'
  | 'INVALID_CREDENTIALS'
  | 'INVALID_REQUEST'
  | 'MOBILE_INVALID'
  | 'OTP_ATTEMPTS_EXCEEDED'
  | 'OTP_EXPIRED'
  | 'OTP_INVALID'
  | 'OTP_RESEND_NOT_READY'
  | 'OTP_SEND_UNAVAILABLE'
  | 'ORIGIN_NOT_ALLOWED'
  | 'REFRESH_TOKEN_EXPIRED'
  | 'REFRESH_TOKEN_INVALID'
  | 'REFRESH_TOKEN_REUSED';

export class AuthenticationError extends Error {
  constructor(
    readonly statusCode: number,
    readonly code: AuthenticationErrorCode,
    message: string,
    readonly retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = 'AuthenticationError';
  }
}
