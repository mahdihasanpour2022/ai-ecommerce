import { createServer } from 'node:http';

const port = 3202;

async function jsonBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function cookies(header = '') {
  return Object.fromEntries(
    header
      .split(';')
      .map((part) => part.trim().split('='))
      .filter(([name]) => name)
      .map(([name, ...value]) => [name, decodeURIComponent(value.join('='))]),
  );
}

const server = createServer(async (request, response) => {
  const state = cookies(request.headers.cookie);
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (request.method === 'GET' && request.url === '/api/v1/auth/otp/flow') {
    const pending = state.admin_otp_flow === 'synthetic-flow';
    response.writeHead(200).end(
      JSON.stringify({
        statusCode: 200,
        hasError: false,
        code: 'OTP_FLOW_FETCHED',
        message: 'وضعیت ورود دریافت شد.',
        count: 0,
        result: null,
        singleResult: pending
          ? {
              stage: 'OTP_PENDING',
              maskedMobile: '09*****1700',
              expiresAt: '2026-12-11T10:10:00.000Z',
              resendAvailableAt: '2026-12-11T10:01:00.000Z',
            }
          : { stage: 'MOBILE_REQUIRED' },
        details: null,
      }),
    );
    return;
  }

  if (request.method === 'POST' && request.url === '/api/v1/auth/otp/request') {
    const body = await jsonBody(request);
    if (body.mobile === '+989120000000') {
      response.writeHead(403).end(
        JSON.stringify({
          statusCode: 403,
          hasError: true,
          code: 'ADMIN_ACCESS_REQUIRED',
          message: 'دسترسی لازم برای ورود به پنل را ندارید.',
          count: 0,
          result: null,
          singleResult: null,
          details: null,
        }),
      );
      return;
    }
    response.setHeader('Set-Cookie', 'admin_otp_flow=synthetic-flow; Path=/; HttpOnly; SameSite=Strict');
    response.writeHead(200).end(
      JSON.stringify({
        statusCode: 200,
        hasError: false,
        code: 'OTP_REQUESTED',
        message: 'کد ورود ارسال شد.',
        count: 0,
        result: null,
        singleResult: {
          stage: 'OTP_PENDING',
          maskedMobile: '09*****1700',
          expiresAt: '2026-12-11T10:10:00.000Z',
          resendAvailableAt: '2026-12-11T10:01:00.000Z',
        },
        details: null,
      }),
    );
    return;
  }

  if (request.method === 'POST' && request.url === '/api/v1/auth/otp/verify') {
    const body = await jsonBody(request);
    if (body.code !== '123456' || state.admin_otp_flow !== 'synthetic-flow') {
      response.writeHead(422).end(
        JSON.stringify({
          statusCode: 422,
          hasError: true,
          code: 'OTP_INVALID',
          message: 'کد یک‌بارمصرف معتبر نیست.',
          count: 0,
          result: null,
          singleResult: null,
          details: null,
        }),
      );
      return;
    }
    response.setHeader('Set-Cookie', [
      'admin_otp_flow=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict',
      'admin_access_token=synthetic-access; Path=/; HttpOnly; SameSite=Strict',
      'admin_refresh_token=synthetic-refresh; Path=/; HttpOnly; SameSite=Strict',
      'admin_csrf_token=synthetic-csrf; Path=/; SameSite=Strict',
      'e2e_auth=authenticated; Path=/; SameSite=Strict',
    ]);
    response.writeHead(200).end(
      JSON.stringify({
        statusCode: 200,
        hasError: false,
        code: 'LOGIN_SUCCESS',
        message: 'ورود با موفقیت انجام شد.',
        count: 0,
        result: null,
        singleResult: {
          csrfToken: 'synthetic-csrf',
          admin: {
            id: '55555555-5555-4555-8555-555555555555',
            mobile: '+989217101700',
            displayName: 'مدیر فروشگاه',
          },
          authorization: {
            roles: ['SUPER_ADMIN'],
            permissions: ['admin.access', 'admin.access.manage'],
          },
        },
        details: null,
      }),
    );
    return;
  }

  if (request.method === 'GET' && request.url === '/api/v1/admin-access') {
    if (state.e2e_auth !== 'authenticated') {
      response.writeHead(401).end(
        JSON.stringify({
          statusCode: 401,
          hasError: true,
          code: 'AUTHENTICATION_REQUIRED',
          message: 'نشست معتبر نیست.',
          count: 0,
          result: null,
          singleResult: null,
          details: null,
        }),
      );
      return;
    }
    if (state.e2e_role === 'admin') {
      response.writeHead(403).end(
        JSON.stringify({
          statusCode: 403,
          hasError: true,
          code: 'INSUFFICIENT_PERMISSION',
          message: 'مجوز لازم برای انجام این عملیات را ندارید.',
          count: 0,
          result: null,
          singleResult: null,
          details: null,
        }),
      );
      return;
    }
    response.writeHead(200).end(
      JSON.stringify({
        statusCode: 200,
        hasError: false,
        code: 'ADMIN_ACCESS_LISTED',
        message: 'فهرست دسترسی‌های ادمین دریافت شد.',
        count: 2,
        result: [
          {
            id: '55555555-5555-4555-8555-555555555555',
            mobile: '+989217101700',
            role: 'SUPER_ADMIN',
            createdAt: '2026-12-11T10:00:00.000Z',
          },
          {
            id: '66666666-6666-4666-8666-666666666666',
            mobile: '+989122222222',
            role: 'ADMIN',
            createdAt: '2026-12-10T10:00:00.000Z',
          },
        ],
        singleResult: null,
        details: null,
      }),
    );
    return;
  }

  if (request.method === 'GET' && request.url?.startsWith('/api/v1/admin/catalog/products?')) {
    if (state.e2e_auth !== 'authenticated') {
      response.writeHead(401).end(
        JSON.stringify({
          statusCode: 401,
          hasError: true,
          code: 'AUTHENTICATION_REQUIRED',
          message: 'نشست معتبر نیست.',
          count: 0,
          result: null,
          singleResult: null,
          details: null,
        }),
      );
      return;
    }
    const now = '2026-09-11T10:00:00.000Z';
    const requestUrl = new URL(request.url, 'http://127.0.0.1');
    const page = Number(requestUrl.searchParams.get('page') ?? '1');
    const pageSize = Number(requestUrl.searchParams.get('pageSize') ?? '15');
    const allProducts = Array.from({ length: 16 }, (_, index) => ({
        id: `323e4567-e89b-42d3-a456-${String(index + 1).padStart(12, '0')}`,
        name: index === 0 ? 'پیراهن لینن' : `محصول ${index + 1}`,
        description: null,
        tag: null,
        category: { id: '223e4567-e89b-42d3-a456-426614174001', name: 'پیراهن' },
        status: 'ACTIVE',
        variantCount: 3,
        activeVariantCount: 2,
        sizes: ['M'],
        colors: ['مشکی'],
        mainImage: null,
        originalPriceRial: 1_200_000,
        finalPriceRial: 1_080_000,
        discountPercent: 10,
        currency: 'IRR',
        totalOnHandQuantity: 12,
        mainSpecs: [],
        specificationCount: 0,
        rate: { rateScore: 0, rateCount: 0 },
        createdAt: now,
        updatedAt: now,
      }));
    const products = allProducts.slice((page - 1) * pageSize, page * pageSize);
    response.writeHead(200).end(
      JSON.stringify({
        statusCode: 200,
        hasError: false,
        code: 'PRODUCTS_FETCHED',
        message: 'محصولات با موفقیت دریافت شدند.',
        count: products.length,
        result: products,
        singleResult: null,
        details: null,
        page,
        pageSize,
        totalItems: allProducts.length,
        totalPages: Math.ceil(allProducts.length / pageSize),
      }),
    );
    return;
  }

  if (
    request.method === 'GET' &&
    request.url?.startsWith('/api/v1/admin/catalog/categories?')
  ) {
    if (state.e2e_auth !== 'authenticated') {
      response.writeHead(401).end(
        JSON.stringify({
          statusCode: 401,
          hasError: true,
          code: 'AUTHENTICATION_REQUIRED',
          message: 'نشست معتبر نیست.',
          count: 0,
          result: null,
          singleResult: null,
          details: null,
        }),
      );
      return;
    }
    const now = '2026-09-11T10:00:00.000Z';
    const categories = [
      {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'پوشاک',
        parentId: null,
        level: 1,
        children: [
          {
            id: '223e4567-e89b-42d3-a456-426614174001',
            name: 'مانتو',
            parentId: '123e4567-e89b-12d3-a456-426614174000',
            level: 2,
            children: [],
            createdAt: now,
            updatedAt: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      },
      ...Array.from({ length: 15 }, (_, index) => ({
        id: `423e4567-e89b-42d3-a456-${String(index + 1).padStart(12, '0')}`,
        name: `دسته‌بندی ${index + 2}`,
        parentId: null,
        level: 1,
        children: [],
        createdAt: now,
        updatedAt: now,
      })),
    ];
    response.writeHead(200).end(
      JSON.stringify({
        statusCode: 200,
        hasError: false,
        code: 'CATEGORIES_FETCHED',
        message: 'دسته‌بندی‌ها با موفقیت دریافت شدند.',
        count: categories.length,
        result: categories,
        singleResult: null,
        details: null,
      }),
    );
    return;
  }

  if (
    request.method === 'GET' &&
    (request.url === '/api/v1/admin/catalog/product-options/sizes' ||
      request.url === '/api/v1/admin/catalog/product-options/colors')
  ) {
    if (state.e2e_auth !== 'authenticated') {
      response.writeHead(401).end(
        JSON.stringify({
          statusCode: 401,
          hasError: true,
          code: 'AUTHENTICATION_REQUIRED',
          message: 'نشست معتبر نیست.',
          count: 0,
          result: null,
          singleResult: null,
          details: null,
        }),
      );
      return;
    }
    const isSizes = request.url.endsWith('/sizes');
    const result = isSizes
      ? ['small', 'medium', 'large', 'x-large', '2x-large', '3x-large']
      : [
          { 'color-name': 'blue', 'hex-code': '#2563EB' },
          { 'color-name': 'red', 'hex-code': '#DC2626' },
          { 'color-name': 'green', 'hex-code': '#16A34A' },
          { 'color-name': 'white', 'hex-code': '#FFFFFF' },
          { 'color-name': 'black', 'hex-code': '#111827' },
        ];
    response.writeHead(200).end(
      JSON.stringify({
        statusCode: 200,
        hasError: false,
        code: isSizes ? 'PRODUCT_SIZES_FETCHED' : 'PRODUCT_COLORS_FETCHED',
        message: isSizes ? 'سایزهای محصول دریافت شدند.' : 'رنگ‌های محصول دریافت شدند.',
        count: result.length,
        result,
        singleResult: null,
        details: null,
      }),
    );
    return;
  }

  if (request.method !== 'POST' || request.url !== '/api/v1/auth/bootstrap') {
    response.writeHead(404).end();
    return;
  }
  if (state.e2e_auth !== 'authenticated') {
    response.writeHead(401).end(
      JSON.stringify({
        statusCode: 401,
        hasError: true,
        code: 'AUTHENTICATION_REQUIRED',
        message: 'نشست معتبر نیست.',
        count: 0,
        result: null,
        singleResult: null,
        details: null,
      }),
    );
    return;
  }
  response.setHeader('Set-Cookie', 'admin_csrf_token=synthetic-csrf; Path=/; SameSite=Strict');
  response.writeHead(200).end(
    JSON.stringify({
      statusCode: 200,
      hasError: false,
      code: 'AUTHENTICATION_BOOTSTRAPPED',
      message: 'نشست مدیریت با موفقیت بازیابی شد.',
      count: 1,
      result: null,
      singleResult: {
        csrfToken: 'synthetic-csrf',
        admin: {
          id: '55555555-5555-4555-8555-555555555555',
          mobile: '+989217101700',
          displayName: 'مدیر فروشگاه',
        },
        authorization:
          state.e2e_role === 'admin'
            ? {
                roles: ['ADMIN'],
                permissions: [
                  'admin.access',
                  'catalog.read',
                  'catalog.manage',
                  'inventory.update',
                  'product.media.manage',
                  'settings.price.display.unit.update',
                ],
              }
            : {
                roles: ['SUPER_ADMIN'],
                permissions: ['admin.access', 'admin.access.manage'],
              },
      },
      details: null,
    }),
  );
});

server.listen(port, '127.0.0.1');

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
