'use client';

import { useAuth } from '@/app/auth/auth-provider';
import { safeReturnDestination } from '@/app/auth/return-destination';
import { StatusPanel } from '@/app/components/status-panel';
import { ThemeToggle } from '@/app/components/theme-toggle';
import { normalizeHttpFailure } from '@/app/http/http-client';
import { LoginForm } from '@/features/login/components/login-form';
import type { MobileLoginValues, OtpLoginValues } from '@/features/login/schemas/login-schema';
import { App } from 'antd';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function LoginScreen({ returnTo }: Readonly<{ returnTo: string | null }>) {
  const router = useRouter();
  const { message } = App.useApp();
  const { state, requestOtp, verifyOtp } = useAuth();
  const destination = safeReturnDestination(returnTo);

  useEffect(() => {
    if (state.phase === 'authenticated') router.replace(destination);
  }, [destination, router, state.phase]);

  async function handleOtpRequest(values: MobileLoginValues) {
    if (state.phase !== 'unauthenticated' || state.submitting !== null) return;
    try {
      await requestOtp(values.mobile);
    } catch (error) {
      await message.error({
        key: 'admin-login-request-error',
        content: normalizeHttpFailure(error).message,
      });
    }
  }

  async function handleOtpVerification(values: OtpLoginValues) {
    if (state.phase !== 'unauthenticated' || state.submitting !== null) return;
    try {
      await verifyOtp(values.code);
    } catch (error) {
      await message.error({
        key: 'admin-login-verification-error',
        content: normalizeHttpFailure(error).message,
      });
    }
  }

  if (state.phase === 'bootstrapping' || state.phase === 'authenticated') return null;
  if (state.phase === 'error') {
    return <StatusPanel title="ورود به پنل ممکن نشد" message={state.message} />;
  }

  return (
    <main className="bg-surface md:bg-login-page grid min-h-screen items-start p-0 md:place-items-center md:p-6 lg:p-8">
      <section
        className="bg-surface md:min-h-login-shell md:max-w-login-shell md:grid-cols-login-shell md:border-border md:shadow-login-shell grid min-h-screen w-full grid-cols-1 border-0 shadow-none md:overflow-hidden md:rounded-3xl md:border"
        aria-labelledby="login-title"
      >
        <div className="flex min-h-screen min-w-0 flex-col p-6 sm:p-10 md:min-h-0 lg:p-12">
          <div className="flex items-center justify-between gap-3">
            <div className="text-foreground flex items-center gap-3 text-sm font-extrabold">
              <span
                className="bg-login-mark shadow-login-mark grid size-8 place-items-center rounded-xl text-white"
                aria-hidden="true"
              >
                elix
              </span>
              <span>پنل مدیریت فروشگاه</span>
            </div>
            <ThemeToggle />
          </div>
          <div className="my-auto w-full max-w-sm py-8">
            <h1
              className="m-0 text-2xl leading-snug font-bold tracking-tight lg:text-3xl"
              id="login-title"
            >
              ورود به پنل مدیریت
            </h1>
            <p className="text-muted mt-2 mb-0 text-sm leading-8">
              شماره موبایل خود را جهت ارسال کد وارد کنید.
            </p>
            <LoginForm
              flow={state.flow}
              submitting={state.submitting}
              error={state.message}
              onRequestOtp={handleOtpRequest}
              onVerifyOtp={handleOtpVerification}
            />
          </div>
        </div>
        <aside
          className="bg-login-showcase relative isolate hidden min-w-0 flex-col justify-center overflow-hidden p-8 text-white md:flex lg:p-16"
          aria-hidden="true"
        >
          <div className="shadow-login-glow absolute -top-32 -right-44 -z-10 size-128 rounded-full border border-white/15" />
          <div className="max-w-lg">
            <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold">
              مدیریت یکپارچه
            </span>
            <h2 className="mt-3 mb-0 text-3xl leading-relaxed font-black lg:text-4xl">
              فروشگاهتان را مدیریت کنید
            </h2>
            <p className="mt-3 mb-0 max-w-md text-sm leading-8 text-white/80">
              محصولات، موجودی و عملکرد فروش در یک فضای ساده و حرفه‌ای.
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}
