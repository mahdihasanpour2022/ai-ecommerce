import assert from 'node:assert/strict';
import test from 'node:test';
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios';
import { createAuthApi } from '../app/auth/auth-api';
import { createCsrfCredentialStore } from '../app/http/csrf-credential';
import { createHttpClient } from '../app/http/http-client';

function apiResponse(singleResult: unknown, code: string) {
  return {
    statusCode: 200,
    hasError: false,
    message: 'عملیات با موفقیت انجام شد.',
    code,
    count: 0,
    result: null,
    singleResult,
    details: null,
  };
}

void test('uses the same-origin OTP flow and preserves the logout CSRF policy', async () => {
  const calls: InternalAxiosRequestConfig[] = [];
  const credentials = createCsrfCredentialStore();
  credentials.set('session-csrf');
  const flow = {
    stage: 'OTP_PENDING',
    maskedMobile: '09*****1700',
    expiresAt: '2026-12-11T10:00:00.000Z',
    resendAvailableAt: '2026-12-11T09:59:00.000Z',
  } as const;
  const current = {
    csrfToken: 'csrf-value',
    admin: { id: 'admin-1', mobile: '+989217101700', displayName: null },
    authorization: { roles: ['SUPER_ADMIN'], permissions: ['admin.access'] },
  };
  const adapter: AxiosAdapter = async (config) => {
    calls.push(config);
    const data =
      config.url === '/auth/logout'
        ? apiResponse(null, 'LOGOUT_SUCCESS')
        : config.url === '/auth/otp/verify'
          ? apiResponse(current, 'LOGIN_SUCCESS')
          : apiResponse(flow, 'OTP_FLOW_FETCHED');
    return { data, status: 200, statusText: 'OK', headers: {}, config };
  };
  const api = createAuthApi(
    createHttpClient({ adapter, baseURL: '/api/v1', credentials }),
  );

  assert.equal((await api.getOtpFlow()).stage, 'OTP_PENDING');
  assert.equal((await api.requestOtp('09217101700')).stage, 'OTP_PENDING');
  assert.equal((await api.verifyOtp('654321')).admin.mobile, '+989217101700');
  await api.logout();

  assert.deepEqual(
    calls.map((call) => [call.method, call.url]),
    [
      ['get', '/auth/otp/flow'],
      ['post', '/auth/otp/request'],
      ['post', '/auth/otp/verify'],
      ['post', '/auth/logout'],
    ],
  );
  assert.deepEqual(JSON.parse(String(calls[1]?.data)) as unknown, { mobile: '09217101700' });
  assert.deepEqual(JSON.parse(String(calls[2]?.data)) as unknown, { code: '654321' });
  assert.ok(calls.slice(0, 3).every((call) => !call.headers.has('X-CSRF-Token')));
  assert.equal(calls[3]?.headers.get('X-CSRF-Token'), 'session-csrf');
});

void test('rejects malformed OTP success without exposing response data', async () => {
  const adapter: AxiosAdapter = async (config) => ({
    data: { unexpected: 'value' },
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  });
  const api = createAuthApi(createHttpClient({ adapter, baseURL: '/api/v1' }));

  await assert.rejects(api.verifyOtp('654321'), { code: 'INVALID_RESPONSE', status: 502 });
});
