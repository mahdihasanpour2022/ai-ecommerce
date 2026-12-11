export interface AdminIdentity {
  readonly id: string;
  readonly mobile: string;
  readonly displayName: string | null;
}

export type AdminOtpFlow =
  | { readonly stage: 'MOBILE_REQUIRED' }
  | {
      readonly stage: 'OTP_PENDING';
      readonly maskedMobile: string;
      readonly expiresAt: string;
      readonly resendAvailableAt: string;
    };

export interface CurrentAuthentication {
  readonly admin: AdminIdentity;
  readonly authorization: {
    readonly roles: readonly string[];
    readonly permissions: readonly string[];
  };
}

export type AuthErrorKind = 'connectivity' | 'forbidden' | 'server';

export type AuthState =
  | { readonly phase: 'bootstrapping' }
  | {
      readonly phase: 'authenticated';
      readonly current: CurrentAuthentication;
      readonly logout: { readonly submitting: boolean; readonly message: string | null };
    }
  | {
      readonly phase: 'unauthenticated';
      readonly flow: AdminOtpFlow;
      readonly message: string | null;
      readonly submitting: 'request' | 'verify' | null;
    }
  | {
      readonly phase: 'error';
      readonly kind: AuthErrorKind;
      readonly message: string;
      readonly recoverable: boolean;
    };

export type AuthAction =
  | { readonly type: 'bootstrap-started' }
  | {
      readonly type: 'authenticated';
      readonly current: CurrentAuthentication;
    }
  | {
      readonly type: 'unauthenticated';
      readonly message?: string;
      readonly flow?: AdminOtpFlow;
    }
  | {
      readonly type: 'failed';
      readonly kind: AuthErrorKind;
      readonly message: string;
      readonly recoverable: boolean;
    }
  | { readonly type: 'otp-request-started' }
  | { readonly type: 'otp-requested'; readonly flow: AdminOtpFlow }
  | { readonly type: 'otp-verify-started' }
  | {
      readonly type: 'login-failed';
      readonly message: string;
      readonly flow?: AdminOtpFlow;
    }
  | { readonly type: 'logout-started' }
  | { readonly type: 'logout-failed'; readonly message: string };

export function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'bootstrap-started':
      return { phase: 'bootstrapping' };
    case 'authenticated':
      return {
        phase: 'authenticated',
        current: action.current,
        logout: { submitting: false, message: null },
      };
    case 'unauthenticated':
      return {
        phase: 'unauthenticated',
        flow: action.flow ?? { stage: 'MOBILE_REQUIRED' },
        message: action.message ?? null,
        submitting: null,
      };
    case 'failed':
      return {
        phase: 'error',
        kind: action.kind,
        message: action.message,
        recoverable: action.recoverable,
      };
    case 'otp-request-started':
      return state.phase === 'unauthenticated'
        ? { ...state, message: null, submitting: 'request' }
        : state;
    case 'otp-requested':
      return {
        phase: 'unauthenticated',
        flow: action.flow,
        message: null,
        submitting: null,
      };
    case 'otp-verify-started':
      return state.phase === 'unauthenticated'
        ? { ...state, message: null, submitting: 'verify' }
        : state;
    case 'login-failed':
      return {
        phase: 'unauthenticated',
        flow:
          action.flow ??
          (state.phase === 'unauthenticated' ? state.flow : { stage: 'MOBILE_REQUIRED' }),
        message: action.message,
        submitting: null,
      };
    case 'logout-started':
      return state.phase === 'authenticated'
        ? { ...state, logout: { submitting: true, message: null } }
        : state;
    case 'logout-failed':
      return state.phase === 'authenticated'
        ? { ...state, logout: { submitting: false, message: action.message } }
        : state;
  }
}
