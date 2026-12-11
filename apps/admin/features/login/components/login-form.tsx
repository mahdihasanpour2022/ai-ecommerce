'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { AdminOtpFlow } from '../../../app/auth/auth-types';
import { UiButton } from '../../../app/components/shared/ui-button';
import { UiForm } from '../../../app/components/shared/ui-form';
import type { MobileLoginValues, OtpLoginValues } from '../schemas/login-schema';
import { mobileLoginSchema, otpLoginSchema } from '../schemas/login-schema';

interface LoginFormProps {
  readonly flow: AdminOtpFlow;
  readonly submitting: 'request' | 'verify' | null;
  readonly error: string | null;
  readonly onRequestOtp: (values: MobileLoginValues) => Promise<void>;
  readonly onVerifyOtp: (values: OtpLoginValues) => Promise<void>;
}

export function LoginForm(props: LoginFormProps) {
  const mobileForm = useForm<MobileLoginValues>({
    resolver: zodResolver(mobileLoginSchema),
    defaultValues: { mobile: '' },
    shouldFocusError: true,
    mode: 'onSubmit',
  });
  const otpForm = useForm<OtpLoginValues>({
    resolver: zodResolver(otpLoginSchema),
    defaultValues: { code: '' },
    shouldFocusError: true,
    mode: 'onSubmit',
  });
  const requestPending = props.submitting === 'request' || mobileForm.formState.isSubmitting;
  const verifyPending = props.submitting === 'verify' || otpForm.formState.isSubmitting;

  if (props.flow.stage === 'MOBILE_REQUIRED') {
    const submitMobile = mobileForm.handleSubmit(props.onRequestOtp);
    return (
      <UiForm.Root className="mt-6 gap-4" onSubmit={(event) => void submitMobile(event)}>
        <UiForm.Field>
          <UiForm.Label htmlFor="mobile">شماره موبایل</UiForm.Label>
          <UiForm.TextInput
            id="mobile"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            required
            maxLength={14}
            placeholder="۰۹۱۲۱۲۳۴۵۶۷"
            aria-invalid={mobileForm.formState.errors.mobile ? 'true' : 'false'}
            aria-describedby={mobileForm.formState.errors.mobile ? 'mobile-error' : undefined}
            disabled={requestPending}
            {...mobileForm.register('mobile')}
          />
          {mobileForm.formState.errors.mobile ? (
            <UiForm.Error id="mobile-error" className="text-red-700! dark:text-red-300!">
              {mobileForm.formState.errors.mobile.message}
            </UiForm.Error>
          ) : null}
        </UiForm.Field>
        {props.error ? (
          <UiForm.SubmissionError id="login-error">{props.error}</UiForm.SubmissionError>
        ) : null}
        <UiButton
          className="w-full"
          type="submit"
          disabled={requestPending}
          loading={requestPending}
        >
          {requestPending ? 'در حال ارسال…' : 'دریافت کد ورود'}
        </UiButton>
      </UiForm.Root>
    );
  }

  const submitOtp = otpForm.handleSubmit(async (values) => {
    otpForm.resetField('code');
    await props.onVerifyOtp(values);
  });
  return (
    <UiForm.Root className="mt-6 gap-4" onSubmit={(event) => void submitOtp(event)}>
      <p className="m-0 text-sm leading-7 text-muted">
        کد ارسال‌شده به <bdi dir="ltr">{props.flow.maskedMobile}</bdi> را وارد کنید.
      </p>
      <UiForm.Field>
        <UiForm.Label htmlFor="otp-code">کد یک‌بارمصرف</UiForm.Label>
        <UiForm.TextInput
          id="otp-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          dir="ltr"
          required
          minLength={6}
          maxLength={6}
          pattern="[0-9۰-۹٠-٩]{6}"
          placeholder="کد ۶ رقمی"
          aria-invalid={otpForm.formState.errors.code ? 'true' : 'false'}
          aria-describedby={otpForm.formState.errors.code ? 'otp-code-error' : undefined}
          disabled={verifyPending}
          {...otpForm.register('code')}
        />
        {otpForm.formState.errors.code ? (
          <UiForm.Error id="otp-code-error" className="text-red-700! dark:text-red-300!">
            {otpForm.formState.errors.code.message}
          </UiForm.Error>
        ) : null}
      </UiForm.Field>
      {props.error ? (
        <UiForm.SubmissionError id="login-error">{props.error}</UiForm.SubmissionError>
      ) : null}
      <UiButton
        className="w-full"
        type="submit"
        disabled={verifyPending}
        loading={verifyPending}
      >
        {verifyPending ? 'در حال بررسی…' : 'تأیید و ورود'}
      </UiButton>
    </UiForm.Root>
  );
}
