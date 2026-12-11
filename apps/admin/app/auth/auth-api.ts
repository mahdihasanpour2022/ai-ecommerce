import { AdminHttpError, httpClient } from '../http/http-client';
import type { AxiosInstance } from 'axios';
import type { AdminOtpFlow, CurrentAuthentication } from './auth-types';
import { parseCurrentAuthentication } from './session-contract';
import { isNoPayloadSuccess, successSingle } from '../http/api-response';

export interface AuthApi {
  getOtpFlow(signal?: AbortSignal): Promise<AdminOtpFlow>;
  requestOtp(mobile: string, signal?: AbortSignal): Promise<AdminOtpFlow>;
  verifyOtp(code: string, signal?: AbortSignal): Promise<CurrentAuthentication>;
  logout(signal?: AbortSignal): Promise<void>;
}

function requireCurrent(body: unknown): CurrentAuthentication {
  const current = parseCurrentAuthentication(body);
  if (current === null) throw new AdminHttpError('http', 502, 'INVALID_RESPONSE');
  return current;
}

function requireOtpFlow(body: unknown): AdminOtpFlow {
  const value = successSingle(body, 200);
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new AdminHttpError('http', 502, 'INVALID_RESPONSE');
  }
  const flow = value as Record<string, unknown>;
  if (flow.stage === 'MOBILE_REQUIRED' && Object.keys(flow).length === 1) {
    return { stage: 'MOBILE_REQUIRED' };
  }
  if (
    flow.stage === 'OTP_PENDING' &&
    typeof flow.maskedMobile === 'string' &&
    typeof flow.expiresAt === 'string' &&
    !Number.isNaN(Date.parse(flow.expiresAt)) &&
    typeof flow.resendAvailableAt === 'string' &&
    !Number.isNaN(Date.parse(flow.resendAvailableAt))
  ) {
    return {
      stage: 'OTP_PENDING',
      maskedMobile: flow.maskedMobile,
      expiresAt: flow.expiresAt,
      resendAvailableAt: flow.resendAvailableAt,
    };
  }
  throw new AdminHttpError('http', 502, 'INVALID_RESPONSE');
}

export function createAuthApi(client: AxiosInstance = httpClient): AuthApi {
  return {
    async getOtpFlow(signal) {
      const response = await client.get<unknown>('/auth/otp/flow', {
        ...(signal ? { signal } : {}),
        authPolicy: { csrf: 'omit', failure: 'caller', refresh: 'never' },
      });
      return requireOtpFlow(response.data);
    },
    async requestOtp(mobile, signal) {
      const response = await client.post<unknown>(
        '/auth/otp/request',
        { mobile },
        {
          ...(signal ? { signal } : {}),
          authPolicy: { csrf: 'omit', failure: 'caller', refresh: 'never' },
        },
      );
      return requireOtpFlow(response.data);
    },
    async verifyOtp(code, signal) {
      const response = await client.post<unknown>(
        '/auth/otp/verify',
        { code },
        {
          ...(signal ? { signal } : {}),
          authPolicy: { csrf: 'omit', failure: 'caller', refresh: 'never' },
        },
      );
      return requireCurrent(successSingle(response.data, response.status));
    },
    async logout(signal) {
      const response = await client.post<unknown>('/auth/logout', undefined, {
        ...(signal ? { signal } : {}),
        authPolicy: { csrf: 'required', failure: 'caller', refresh: 'never' },
      });
      if (!isNoPayloadSuccess(response.data, 200)) {
        throw new AdminHttpError('http', 502, 'INVALID_RESPONSE');
      }
    },
  };
}
