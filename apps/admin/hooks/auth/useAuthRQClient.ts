'use client';

import { useMemo } from 'react';
import type { AuthApi } from '../../app/auth/auth-api';
import { createAuthApi } from '../../app/auth/auth-api';
import type { AdminOtpFlow, CurrentAuthentication } from '../../app/auth/auth-types';
import { useRQSender } from '../rq_hooks/useRQSender';

interface RequestOtpVariables {
  readonly mobile: string;
  readonly signal?: AbortSignal;
}

interface VerifyOtpVariables {
  readonly code: string;
  readonly signal?: AbortSignal;
}

const authApi = createAuthApi();

export function useAuthRQClient(baseClient: AuthApi = authApi): AuthApi {
  const requestOtpMutation = useRQSender<AdminOtpFlow, RequestOtpVariables>({
    mutationKey: ['auth', 'otp', 'request'],
    mutationFn: ({ mobile, signal }) => baseClient.requestOtp(mobile, signal),
  });
  const verifyOtpMutation = useRQSender<CurrentAuthentication, VerifyOtpVariables>({
    mutationKey: ['auth', 'otp', 'verify'],
    mutationFn: ({ code, signal }) => baseClient.verifyOtp(code, signal),
  });
  const logoutMutation = useRQSender<void, AbortSignal | undefined>({
    mutationKey: ['auth', 'logout'],
    mutationFn: (signal) => baseClient.logout(signal),
  });
  const requestOtp = requestOtpMutation.mutateAsync;
  const verifyOtp = verifyOtpMutation.mutateAsync;
  const logout = logoutMutation.mutateAsync;
  return useMemo<AuthApi>(
    () => ({
      getOtpFlow: (signal) => baseClient.getOtpFlow(signal),
      requestOtp: (mobile, signal) =>
        requestOtp({ mobile, ...(signal ? { signal } : {}) }),
      verifyOtp: (code, signal) => verifyOtp({ code, ...(signal ? { signal } : {}) }),
      logout: (signal) => logout(signal),
    }),
    [baseClient, logout, requestOtp, verifyOtp],
  );
}
