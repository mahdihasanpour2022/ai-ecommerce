import assert from 'node:assert/strict';
import test from 'node:test';
import { AdminHttpError } from '../app/http/http-client';
import {
  ACCOUNT_DISABLED_MESSAGE,
  CONNECTIVITY_MESSAGE,
  CSRF_MESSAGE,
  FORBIDDEN_MESSAGE,
  INVALID_CREDENTIALS_MESSAGE,
  RATE_LIMIT_MESSAGE,
  applyCredentialPolicy,
  mapBootstrapFailure,
  mapLoginFailure,
} from '../app/auth/auth-errors';
import { createCsrfCredentialStore } from '../app/http/csrf-credential';
import { authReducer } from '../app/auth/auth-types';
import type { AuthState, CurrentAuthentication } from '../app/auth/auth-types';

const initial: AuthState = { phase: 'bootstrapping' };
const current: CurrentAuthentication = {
  admin: { id: 'admin-1', mobile: '+989217101700', displayName: 'مدیر آزمون' },
  authorization: { roles: ['SUPER_ADMIN'], permissions: ['admin.access'] },
};

void test('moves through OTP request, verification failure, and authenticated states', () => {
  const ready = authReducer(initial, { type: 'unauthenticated' });
  const pending = authReducer(ready, { type: 'otp-request-started' });
  assert.deepEqual(pending, {
    phase: 'unauthenticated',
    flow: { stage: 'MOBILE_REQUIRED' },
    message: null,
    submitting: 'request',
  });

  const otpPending = authReducer(pending, {
    type: 'otp-requested',
    flow: {
      stage: 'OTP_PENDING',
      maskedMobile: '09*****1700',
      expiresAt: '2026-12-11T10:00:00.000Z',
      resendAvailableAt: '2026-12-11T09:59:00.000Z',
    },
  });
  assert.equal(otpPending.phase, 'unauthenticated');
  if (otpPending.phase !== 'unauthenticated') return;
  const verifying = authReducer(otpPending, { type: 'otp-verify-started' });

  const failed = authReducer(verifying, {
    type: 'login-failed',
    message: INVALID_CREDENTIALS_MESSAGE,
  });
  assert.deepEqual(failed, {
    phase: 'unauthenticated',
    message: INVALID_CREDENTIALS_MESSAGE,
    flow: otpPending.flow,
    submitting: null,
  });

  const authenticated = authReducer(failed, { type: 'authenticated', current });
  assert.equal(authenticated.phase, 'authenticated');
  if (authenticated.phase === 'authenticated') {
    assert.equal(authenticated.current.admin.mobile, '+989217101700');
    assert.deepEqual(authenticated.logout, { submitting: false, message: null });
  }
});

void test('keeps retryable logout failure in the authenticated state and clears on success', () => {
  const authenticated = authReducer(initial, { type: 'authenticated', current });
  const pending = authReducer(authenticated, { type: 'logout-started' });
  assert.equal(pending.phase, 'authenticated');
  if (pending.phase !== 'authenticated') return;
  assert.deepEqual(pending.logout, { submitting: true, message: null });

  const failed = authReducer(pending, {
    type: 'logout-failed',
    message: CONNECTIVITY_MESSAGE,
  });
  assert.equal(failed.phase, 'authenticated');
  if (failed.phase !== 'authenticated') return;
  assert.deepEqual(failed.logout, { submitting: false, message: CONNECTIVITY_MESSAGE });

  assert.deepEqual(authReducer(failed, { type: 'unauthenticated' }), {
    phase: 'unauthenticated',
    flow: { stage: 'MOBILE_REQUIRED' },
    message: null,
    submitting: null,
  });
});

void test('maps definitive bootstrap and recoverable connectivity outcomes distinctly', () => {
  assert.deepEqual(
    mapBootstrapFailure(new AdminHttpError('http', 401, 'AUTHENTICATION_REQUIRED')),
    {
      type: 'unauthenticated',
    },
  );
  assert.deepEqual(mapBootstrapFailure(new AdminHttpError('http', 401, 'ACCOUNT_DISABLED')), {
    type: 'unauthenticated',
    message: ACCOUNT_DISABLED_MESSAGE,
  });
  assert.deepEqual(
    mapBootstrapFailure(new AdminHttpError('http', 403, 'INSUFFICIENT_PERMISSION')),
    {
      type: 'failed',
      kind: 'forbidden',
      message: FORBIDDEN_MESSAGE,
      recoverable: false,
    },
  );
  assert.deepEqual(mapBootstrapFailure(new AdminHttpError('network', null, 'NETWORK_ERROR')), {
    type: 'failed',
    kind: 'connectivity',
    message: CONNECTIVITY_MESSAGE,
    recoverable: true,
  });
});

void test('maps stable login codes to deterministic Persian feedback', () => {
  assert.equal(
    mapLoginFailure(
      new AdminHttpError('http', 401, 'INVALID_CREDENTIALS', null, [], INVALID_CREDENTIALS_MESSAGE),
    ),
    INVALID_CREDENTIALS_MESSAGE,
  );
  assert.equal(
    mapLoginFailure(
      new AdminHttpError('http', 429, 'AUTH_RATE_LIMITED', '30', [], RATE_LIMIT_MESSAGE),
    ),
    RATE_LIMIT_MESSAGE,
  );
  assert.equal(
    mapLoginFailure(new AdminHttpError('timeout', null, 'REQUEST_TIMEOUT')),
    CONNECTIVITY_MESSAGE,
  );
});

void test('keeps credentials for recoverable uncertainty and clears definitive auth outcomes', () => {
  const credentials = createCsrfCredentialStore();
  credentials.set('session-csrf');
  applyCredentialPolicy(
    { type: 'failed', kind: 'connectivity', message: CONNECTIVITY_MESSAGE, recoverable: true },
    credentials,
  );
  assert.equal(credentials.get(), 'session-csrf');

  applyCredentialPolicy({ type: 'unauthenticated' }, credentials);
  assert.equal(credentials.get(), null);

  credentials.set('new-session-csrf');
  applyCredentialPolicy(
    { type: 'failed', kind: 'forbidden', message: FORBIDDEN_MESSAGE, recoverable: false },
    credentials,
  );
  assert.equal(credentials.get(), null);
});

void test('maps CSRF rejection to the stable recoverable Persian request message', () => {
  assert.deepEqual(mapBootstrapFailure(new AdminHttpError('http', 403, 'CSRF_VALIDATION_FAILED')), {
    type: 'failed',
    kind: 'server',
    message: CSRF_MESSAGE,
    recoverable: true,
  });
});
