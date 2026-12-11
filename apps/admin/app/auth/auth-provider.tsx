'use client';

import { createContext, useContext, useEffect, useReducer, useRef } from 'react';
import type { ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { applyCredentialPolicy, mapBootstrapFailure, mapLoginFailure } from './auth-errors';
import { createSubmissionGate } from './submission-gate';
import { authReducer } from './auth-types';
import type { AuthState, CurrentAuthentication } from './auth-types';
import { performLogout } from './logout-flow';
import { csrfCredentialStore } from '../http/csrf-credential';
import { httpFailureChannel } from '../http/http-failure-channel';
import { useAuthRQClient } from '../../hooks/auth/useAuthRQClient';
import { AdminHttpError } from '../http/http-client';

interface AuthContextValue {
  readonly state: AuthState;
  requestOtp(mobile: string): Promise<void>;
  verifyOtp(code: string): Promise<void>;
  logout(): Promise<void>;
  retryBootstrap(): void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function dispatchBootstrapFailure(
  error: unknown,
  dispatch: React.Dispatch<Parameters<typeof authReducer>[1]>,
  clearCache: () => void,
) {
  const action = mapBootstrapFailure(error);
  applyCredentialPolicy(action, csrfCredentialStore);
  if (action.type === 'unauthenticated' || (action.type === 'failed' && !action.recoverable)) {
    clearCache();
  }
  dispatch(action);
}

export function AuthProvider({
  children,
  initialCurrent,
}: Readonly<{ children: ReactNode; initialCurrent: CurrentAuthentication | null }>) {
  const api = useAuthRQClient();
  const queryClient = useQueryClient();
  const [state, dispatch] = useReducer(
    authReducer,
    initialCurrent === null
      ? { phase: 'bootstrapping' }
      : authReducer({ phase: 'bootstrapping' }, { type: 'authenticated', current: initialCurrent }),
  );
  const requestOtpGate = useRef(createSubmissionGate<readonly [string], void>());
  const verifyOtpGate = useRef(createSubmissionGate<readonly [string], void>());
  const logoutGate = useRef(createSubmissionGate<readonly [], void>());

  useEffect(
    () =>
      httpFailureChannel.subscribe((error) => {
        dispatchBootstrapFailure(error, dispatch, () => queryClient.clear());
      }),
    [queryClient],
  );

  useEffect(() => {
    if (initialCurrent !== null) return;
    const controller = new AbortController();
    void api
      .getOtpFlow(controller.signal)
      .then((flow) => dispatch({ type: 'unauthenticated', flow }))
      .catch((error: unknown) => {
        if (error instanceof AdminHttpError && error.kind === 'canceled') return;
        dispatchBootstrapFailure(error, dispatch, () => queryClient.clear());
      });
    return () => controller.abort();
  }, [api, initialCurrent, queryClient]);

  async function performOtpRequest(mobile: string): Promise<void> {
    dispatch({ type: 'otp-request-started' });
    try {
      const flow = await api.requestOtp(mobile);
      dispatch({ type: 'otp-requested', flow });
    } catch (error) {
      dispatch({ type: 'login-failed', message: mapLoginFailure(error) });
      throw error;
    }
  }

  async function performOtpVerification(code: string): Promise<void> {
    dispatch({ type: 'otp-verify-started' });
    csrfCredentialStore.clear();
    queryClient.clear();
    try {
      const current = await api.verifyOtp(code);
      dispatch({ type: 'authenticated', current });
    } catch (error) {
      csrfCredentialStore.clear();
      const resetFlow =
        error instanceof AdminHttpError &&
        [
          'ADMIN_ACCESS_REQUIRED',
          'AUTH_FLOW_INVALID',
          'OTP_ATTEMPTS_EXCEEDED',
          'OTP_EXPIRED',
        ].includes(error.code)
          ? { stage: 'MOBILE_REQUIRED' as const }
          : undefined;
      dispatch({
        type: 'login-failed',
        message: mapLoginFailure(error),
        ...(resetFlow ? { flow: resetFlow } : {}),
      });
      throw error;
    }
  }

  const value: AuthContextValue = {
    state,
    requestOtp: (mobile) => requestOtpGate.current.run(performOtpRequest, mobile),
    verifyOtp: (code) => verifyOtpGate.current.run(performOtpVerification, code),
    logout: () =>
      logoutGate.current.run(() =>
        performLogout(api, csrfCredentialStore, dispatch, () => queryClient.clear()),
      ),
    retryBootstrap: () => window.location.reload(),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider.');
  return value;
}
