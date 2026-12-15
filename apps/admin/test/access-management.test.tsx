import { QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from 'antd';
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';

import { AdminNavigation } from '@/app/(routes)/(panel)/admin-shell';
import { AuthProvider } from '@/app/auth/auth-provider';
import type { CurrentAuthentication } from '@/app/auth/auth-types';
import { httpClient } from '@/app/http/http-client';
import AccessManagementRouteContent from '@/features/access-management/components/access-management-route-content';
import { createAdminQueryClient } from '@/providers/react-query-provider';
import { installDomEnvironment } from '@/test/dom-environment';

const restoreDom = installDomEnvironment();
process.once('beforeExit', restoreDom);
afterEach(() => cleanup());

const superAdmin: CurrentAuthentication = {
  admin: { id: '10000000-0000-4000-8000-000000000001', mobile: '+989121111111', displayName: null },
  authorization: { roles: ['SUPER_ADMIN'], permissions: ['admin.access', 'admin.access.manage'] },
};

const admin: CurrentAuthentication = {
  admin: { id: '10000000-0000-4000-8000-000000000002', mobile: '+989122222222', displayName: null },
  authorization: { roles: ['ADMIN'], permissions: ['admin.access'] },
};

const listResponse = {
  statusCode: 200,
  hasError: false,
  message: 'فهرست دسترسی‌های ادمین دریافت شد.',
  code: 'ADMIN_ACCESS_LISTED',
  count: 2,
  result: [
    { id: superAdmin.admin.id, mobile: superAdmin.admin.mobile, role: 'SUPER_ADMIN', createdAt: '2026-12-10T10:00:00.000Z' },
    { id: admin.admin.id, mobile: admin.admin.mobile, role: 'ADMIN', createdAt: '2026-12-11T10:00:00.000Z' },
  ],
  singleResult: null,
  details: null,
} as const;

void test('Super Admin creates and revokes access while the list is invalidated', async () => {
  const originalAdapter = httpClient.defaults.adapter;
  const calls: Array<{ readonly method: string | undefined; readonly url: string | undefined; readonly data: unknown }> = [];
  httpClient.defaults.adapter = async (config) => {
    calls.push({ method: config.method, url: config.url, data: config.data });
    if (config.method === 'post') {
      return {
        data: {
          statusCode: 201,
          hasError: false,
          message: 'دسترسی ادمین با موفقیت ایجاد شد.',
          code: 'ADMIN_ACCESS_CREATED',
          count: 1,
          result: null,
          singleResult: { id: '10000000-0000-4000-8000-000000000003', mobile: '+989133333333', role: 'ADMIN', createdAt: '2026-12-12T10:00:00.000Z' },
          details: null,
        },
        status: 201,
        statusText: 'Created',
        headers: {},
        config,
      };
    }
    if (config.method === 'delete') {
      return {
        data: {
          statusCode: 200,
          hasError: false,
          message: 'دسترسی ادمین با موفقیت لغو شد.',
          code: 'ADMIN_ACCESS_REVOKED',
          count: 0,
          result: null,
          singleResult: null,
          details: null,
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    }
    return { data: listResponse, status: 200, statusText: 'OK', headers: {}, config };
  };
  document.cookie = 'admin_csrf_token=test-token; Path=/; SameSite=Strict';
  const queryClient = createAdminQueryClient();

  try {
    const screen = render(
      <App message={{ duration: 0.01 }}>
        <QueryClientProvider client={queryClient}>
          <AuthProvider initialCurrent={superAdmin}>
            <AccessManagementRouteContent serverAuthorized />
          </AuthProvider>
        </QueryClientProvider>
      </App>,
    );
    const user = userEvent.setup({ document: globalThis.document });
    await screen.findByRole('heading', { name: 'مدیریت دسترسی‌ها' });
    assert.ok(screen.getAllByText(admin.admin.mobile).length > 0);

    await user.click(screen.getByRole('button', { name: 'ایجاد دسترسی' }));
    const createDialog = await screen.findByRole('dialog', { name: 'ایجاد دسترسی ادمین' });
    const createButton = within(createDialog).getByRole('button', { name: 'ایجاد دسترسی' });
    await user.click(createButton);
    assert.match((await within(createDialog).findByRole('alert')).textContent ?? '', /شماره موبایل معتبر/);
    await user.type(within(createDialog).getByRole('textbox', { name: 'شماره موبایل' }), '۰۹۱۳۳۳۳۳۳۳۳');
    await user.click(createButton);
    await waitFor(() => assert.equal(screen.queryByRole('dialog', { name: 'ایجاد دسترسی ادمین' }), null));
    assert.ok(calls.some(({ method, data }) => method === 'post' && data === '{"mobile":"+989133333333"}'));
    await waitFor(() => assert.ok(calls.filter(({ method }) => method === 'get').length >= 2));

    await user.click(screen.getAllByRole('button', { name: `لغو دسترسی ${admin.admin.mobile}` })[0]!);
    const revokeDialog = await screen.findByRole('dialog', { name: 'لغو دسترسی ادمین' });
    await user.click(within(revokeDialog).getByRole('button', { name: 'لغو دسترسی' }));
    await waitFor(() => assert.equal(screen.queryByRole('dialog', { name: 'لغو دسترسی ادمین' }), null));
    assert.ok(calls.some(({ method, url }) => method === 'delete' && url?.endsWith(admin.admin.id)));
    await waitFor(() => assert.ok(calls.filter(({ method }) => method === 'get').length >= 3));
  } finally {
    if (originalAdapter === undefined) delete httpClient.defaults.adapter;
    else httpClient.defaults.adapter = originalAdapter;
    queryClient.clear();
    document.cookie = 'admin_csrf_token=; Path=/; Max-Age=0; SameSite=Strict';
  }
});

void test('Admin sees neither the access-management link nor protected route content', () => {
  const originalAdapter = httpClient.defaults.adapter;
  let requests = 0;
  httpClient.defaults.adapter = async (config) => {
    requests += 1;
    return { data: listResponse, status: 200, statusText: 'OK', headers: {}, config };
  };
  const queryClient = createAdminQueryClient();

  try {
    const screen = render(
      <App>
        <QueryClientProvider client={queryClient}>
          <AuthProvider initialCurrent={admin}>
            <AdminNavigation pathname="/access-management" permissions={admin.authorization.permissions} />
            <AccessManagementRouteContent serverAuthorized={false} />
          </AuthProvider>
        </QueryClientProvider>
      </App>,
    );
    assert.equal(screen.queryByRole('link', { name: 'مدیریت دسترسی‌ها' }), null);
    assert.ok(screen.getByRole('heading', { name: 'دسترسی مجاز نیست' }));
    assert.equal(screen.queryByRole('button', { name: 'ایجاد دسترسی' }), null);
    assert.equal(requests, 0);
  } finally {
    if (originalAdapter === undefined) delete httpClient.defaults.adapter;
    else httpClient.defaults.adapter = originalAdapter;
    queryClient.clear();
  }
});
