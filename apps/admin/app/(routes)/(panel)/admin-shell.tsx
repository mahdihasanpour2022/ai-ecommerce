'use client';
import { useAuth } from '@/app/auth/auth-provider';
import { loginDestination } from '@/app/auth/return-destination';
import { LogoutButton } from '@/app/components/logout-button';
import { classNames } from '@/app/components/shared/class-names';
import { UiButton } from '@/app/components/shared/ui-button';
import { StatusPanel } from '@/app/components/status-panel';
import { ThemeToggle } from '@/app/components/theme-toggle';
import { CUSTOMER_READ_PERMISSION } from '@/features/customers/interfaces/customer-contract';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';

const routes = [
  { name: 'صفحه اصلی', href: '/' },
  {
    name: 'مدیریت دسترسی‌ها',
    href: '/access-management',
    requiredPermission: 'admin.access.manage',
  },
  {
    name: 'مدیریت کاربران',
    href: '/customers',
    requiredPermission: CUSTOMER_READ_PERMISSION,
  },
  { name: 'مدیریت بنرها', href: '/banners' },
  { name: 'مدیریت دسته‌بندی‌ها', href: '/categories' },
  { name: 'مدیریت محصولات', href: '/products' },
  { name: 'مدیریت رنگ‌ها', href: '/colors' },
  { name: 'مدیریت سایزها', href: '/sizes' },
  { name: 'مدیریت تگ‌ها', href: '/tags' },
] as const;

interface AdminNavigationProps {
  readonly pathname: string;
  readonly permissions: readonly string[];
  readonly onNavigate?: () => void;
}

export function AdminNavigation({ pathname, permissions, onNavigate }: AdminNavigationProps) {
  return (
    <nav
      aria-label="ناوبری پنل مدیریت"
      className="border-border h-fit w-full rounded-xl border p-2 pb-10 sm:border-0 sm:pb-0"
    >
      {routes
        .filter(
          (route) =>
            !('requiredPermission' in route) || permissions.includes(route.requiredPermission),
        )
        .map((route) => (
          <Link
            key={route.name}
            className={classNames(
              'flex min-h-11 items-center border-b border-gray-200 px-3 py-2.5 font-bold no-underline transition-colors',
              pathname === route.href ? 'text-brand-soft/80' : 'text-muted',
            )}
            href={route.href}
            aria-current={pathname === route.href ? 'page' : undefined}
            {...(onNavigate ? { onClick: onNavigate } : {})}
          >
            {route.name}
          </Link>
        ))}
    </nav>
  );
}

export function ProtectedAdminShell({ children }: Readonly<{ children: ReactNode }>) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      } else if (event.key === 'Tab') {
        const links = document.querySelectorAll<HTMLAnchorElement>('#admin-mobile-navigation a');
        const first = closeButtonRef.current;
        const last = links.item(links.length - 1) ?? first;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (state.phase === 'unauthenticated') router.replace(loginDestination(pathname));
  }, [pathname, router, state.phase]);

  if (state.phase === 'bootstrapping' || state.phase === 'unauthenticated') {
    return null;
  }

  if (state.phase === 'error') {
    return (
      <StatusPanel
        title={state.kind === 'forbidden' ? 'دسترسی مجاز نیست' : 'ورود به پنل ممکن نشد'}
        message={state.message}
      />
    );
  }

  const { admin } = state.current;

  return (
    <div
      className="bg-admin-background flex min-h-screen flex-col gap-5 p-5"
      data-testid="admin-shell"
    >
      <header className="bg-surface shadow-panel relative flex items-center gap-4 rounded-2xl px-2! py-5 sm:flex-row sm:items-center sm:justify-between sm:px-4!">
        <UiButton
          ref={menuButtonRef}
          variant="ghost"
          size="icon"
          className="sm:hidden"
          aria-label="باز کردن فهرست پنل"
          aria-expanded={mobileMenuOpen}
          aria-controls="admin-mobile-navigation"
          onClick={() => setMobileMenuOpen(true)}
        >
          <svg
            className="size-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </UiButton>
        <h1 className="mb-0 hidden text-base font-extrabold sm:block">پنل مدیریت فروشگاه</h1>
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2 sm:flex-none sm:justify-end sm:gap-3">
          <p className="text-muted mb-0 min-w-0 truncate text-sm">
            {admin.displayName ?? <bdi dir="ltr">{admin.mobile}</bdi>}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <LogoutButton
              submitting={state.logout.submitting}
              message={state.logout.message}
              onLogout={() => void logout().catch(() => undefined)}
            />
          </div>
        </div>
      </header>

      <aside
        id="admin-mobile-navigation"
        role="dialog"
        aria-modal={mobileMenuOpen ? 'true' : undefined}
        aria-label="فهرست پنل مدیریت"
        inert={!mobileMenuOpen}
        className={classNames(
          'bg-surface shadow-panel fixed inset-0 z-50 overflow-y-auto p-5 transition-transform duration-300 ease-out motion-reduce:transition-none sm:hidden',
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="mb-5 flex justify-end opacity-50">
          <UiButton
            ref={closeButtonRef}
            variant="ghost"
            size="icon"
            aria-label="بستن فهرست پنل"
            onClick={() => {
              setMobileMenuOpen(false);
              menuButtonRef.current?.focus();
            }}
          >
            <svg
              className="size-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </UiButton>
        </div>
        <AdminNavigation
          pathname={pathname}
          permissions={state.current.authorization.permissions}
          onNavigate={() => setMobileMenuOpen(false)}
        />
      </aside>

      <div className="flex flex-1 flex-col gap-5 lg:flex-row">
        <aside
          className="bg-surface shadow-panel hidden w-full rounded-2xl p-5 sm:block lg:w-64"
          aria-label="نوار کناری پنل مدیریت"
        >
          <AdminNavigation
            pathname={pathname}
            permissions={state.current.authorization.permissions}
          />
        </aside>

        <main className="bg-surface shadow-panel min-w-0 flex-1 rounded-2xl p-5">{children}</main>
      </div>
    </div>
  );
}
