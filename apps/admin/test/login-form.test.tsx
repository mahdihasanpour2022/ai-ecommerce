import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { useState } from 'react';
import { cleanup, render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AdminOtpFlow } from '../app/auth/auth-types';
import { LoginForm } from '../features/login/components/login-form';
import { installDomEnvironment } from './dom-environment';

const restoreDom = installDomEnvironment();
process.once('beforeExit', restoreDom);
afterEach(() => cleanup());

const otpFlow: AdminOtpFlow = {
  stage: 'OTP_PENDING',
  maskedMobile: '09*****1700',
  expiresAt: '2026-12-11T10:00:00.000Z',
  resendAvailableAt: '2026-12-11T09:59:00.000Z',
};

void test('shows linked validation and transitions from normalized mobile to OTP', async () => {
  let submittedMobile: string | null = null;
  function Harness() {
    const [flow, setFlow] = useState<AdminOtpFlow>({ stage: 'MOBILE_REQUIRED' });
    return (
      <LoginForm
        flow={flow}
        submitting={null}
        error={null}
        onRequestOtp={async ({ mobile }) => {
          submittedMobile = mobile;
          setFlow(otpFlow);
        }}
        onVerifyOtp={async () => undefined}
      />
    );
  }
  const screen = render(<Harness />);
  const user = userEvent.setup({ document: globalThis.document });

  await user.click(screen.getByRole('button', { name: 'دریافت کد ورود' }));
  const error = await screen.findByRole('alert');
  assert.match(error.textContent ?? '', /شماره موبایل معتبر/);
  const mobile = screen.getByRole('textbox', { name: 'شماره موبایل' });
  assert.equal(mobile.getAttribute('aria-describedby'), 'mobile-error');

  await user.type(mobile, '۰۹۲۱۷۱۰۱۷۰۰');
  await user.click(screen.getByRole('button', { name: 'دریافت کد ورود' }));
  await screen.findByRole('textbox', { name: 'کد یک‌بارمصرف' });
  assert.equal(submittedMobile, '+989217101700');
  assert.match(screen.getByText(/کد ارسال‌شده/).textContent ?? '', /09\*{5}1700/);
});

void test('keeps OTP submit operable for validation and normalizes a successful verification', async () => {
  let submittedCode: string | null = null;
  const screen = render(
    <LoginForm
      flow={otpFlow}
      submitting={null}
      error={null}
      onRequestOtp={async () => undefined}
      onVerifyOtp={async ({ code }) => {
        submittedCode = code;
      }}
    />,
  );
  const user = userEvent.setup({ document: globalThis.document });
  const submit = screen.getByRole('button', { name: 'تأیید و ورود' });
  assert.equal(submit.hasAttribute('disabled'), false);

  await user.click(submit);
  assert.match((await screen.findByRole('alert')).textContent ?? '', /دقیقاً ۶ رقم/);
  await user.type(screen.getByRole('textbox', { name: 'کد یک‌بارمصرف' }), '۱۲۳۴۵۶');
  await user.click(submit);
  await waitFor(() => assert.equal(submittedCode, '123456'));
});
