import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('validates mobile, preserves 403, verifies OTP, and navigates safely', async ({ page }) => {
  const crossSiteResponse = await page.request.post('/api/v1/auth/otp/request', {
    data: { mobile: '+989217101700' },
    headers: { origin: 'https://attacker.example', 'sec-fetch-site': 'cross-site' },
  });
  expect(crossSiteResponse.status()).toBe(403);

  await page.goto('/');

  await expect(page).toHaveURL('/login');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fa-IR');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1, name: 'ورود به پنل مدیریت' })).toBeVisible();
  const mobile = page.getByRole('textbox', { name: 'شماره موبایل' });
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press('Tab');
  await expect(page.locator('button[aria-pressed]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(mobile).toBeFocused();

  await page.getByRole('button', { name: 'دریافت کد ورود' }).click();
  await expect(page.getByText('شماره موبایل معتبر ایران وارد کنید.')).toBeVisible();

  await mobile.fill('09120000000');
  await page.getByRole('button', { name: 'دریافت کد ورود' }).click();
  await expect(
    page.locator('.ant-message').getByText('دسترسی لازم برای ورود به پنل را ندارید.'),
  ).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'شماره موبایل' })).toBeVisible();

  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      ),
    ).toBe(false);
  }

  await mobile.fill('۰۹۲۱۷۱۰۱۷۰۰');
  await page.getByRole('button', { name: 'دریافت کد ورود' }).click();
  const otp = page.getByRole('textbox', { name: 'کد یک‌بارمصرف' });
  await expect(otp).toBeVisible();
  await page.getByRole('button', { name: 'تأیید و ورود' }).click();
  await expect(page.getByText('کد یک‌بارمصرف باید دقیقاً ۶ رقم باشد.')).toBeVisible();

  const accessibility = await new AxeBuilder({ page }).analyze();
  const seriousViolations = accessibility.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  );
  expect(seriousViolations).toEqual([]);

  await otp.fill('۱۲۳۴۵۶');
  await page.getByRole('button', { name: 'تأیید و ورود' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByTestId('admin-shell')).toBeVisible();
  const accessManagementLink = page.locator('a[href="/access-management"]');
  await expect(accessManagementLink).toBeVisible();
  await accessManagementLink.click();
  await expect(page).toHaveURL('/access-management');
  await expect(page.getByRole('row', { name: /\+989122222222/u })).toBeVisible();

  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.getByRole('main')).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      ),
    ).toBe(false);
  }

  const themeToggle = page.locator('button[aria-pressed]');
  await expect(themeToggle).toHaveAttribute('aria-pressed', 'false');
  await themeToggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      ),
    ).toBe(false);
  }
  await themeToggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('renders Admin routes inside the shared authenticated shell', async ({ page }) => {
  test.setTimeout(60_000);
  await page.context().addCookies([
    { name: 'admin_refresh_token', value: 'synthetic-refresh', domain: '127.0.0.1', path: '/' },
    { name: 'admin_access_token', value: 'synthetic-access', domain: '127.0.0.1', path: '/' },
    { name: 'e2e_auth', value: 'authenticated', domain: '127.0.0.1', path: '/' },
    { name: 'e2e_role', value: 'admin', domain: '127.0.0.1', path: '/' },
  ]);

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');

  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('button', { name: 'خروج از حساب' })).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'نوار کناری پنل مدیریت' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'صفحه اصلی' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(page.locator('a[href^="/catalog"]')).toHaveCount(0);
  await expect(page.locator('a[href="/access-management"]')).toHaveCount(0);
  await page.goto('/access-management');
  await expect(
    page.locator('section[role="alert"][aria-labelledby="access-forbidden-title"]'),
  ).toBeVisible();
  await page.goto('/');

  const shellStyles = await page.getByTestId('admin-shell').evaluate((element) => {
    const styles = getComputedStyle(element);
    return { gap: styles.gap, padding: styles.padding };
  });
  expect(shellStyles).toEqual({ gap: '20px', padding: '20px' });

  for (const landmark of [
    page.getByRole('banner'),
    page.getByRole('complementary', { name: 'نوار کناری پنل مدیریت' }),
    page.getByRole('main'),
  ]) {
    const styles = await landmark.evaluate((element) => {
      const computed = getComputedStyle(element);
      return {
        backgroundColor: computed.backgroundColor,
        borderRadius: computed.borderRadius,
        borderWidth: computed.borderTopWidth,
        boxShadow: computed.boxShadow,
        padding: computed.padding,
      };
    });
    expect(styles.backgroundColor).toBe('rgb(255, 255, 255)');
    expect(styles.borderRadius).toBe('16px');
    expect(styles.borderWidth).toBe('0px');
    expect(styles.boxShadow).not.toBe('none');
    expect(styles.padding).toBe('20px');
  }

  const homeLink = page.getByRole('link', { name: 'صفحه اصلی' });

  const darkThemeToggle = page.getByRole('button', { name: 'فعال‌کردن حالت تاریک' });
  await expect(darkThemeToggle).toHaveAttribute('aria-pressed', 'false');
  await darkThemeToggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByTestId('admin-shell')).toHaveCSS('background-color', 'rgb(43, 47, 56)');
  for (const landmark of [
    page.getByRole('banner'),
    page.getByRole('complementary', { name: 'نوار کناری پنل مدیریت' }),
    page.getByRole('main'),
  ]) {
    await expect(landmark).toHaveCSS('background-color', 'rgb(27, 30, 36)');
  }
  const lightThemeToggle = page.getByRole('button', { name: 'فعال‌کردن حالت روشن' });
  await expect(lightThemeToggle).toHaveAttribute('aria-pressed', 'true');
  await lightThemeToggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.getByRole('link', { name: 'مدیریت دسته‌بندی‌ها' }).click();
  await expect(page).toHaveURL('/categories');
  await expect(page.getByRole('heading', { level: 2, name: 'مدیریت دسته‌بندی‌ها' })).toBeVisible();
  await expect(page.getByText('پوشاک')).toBeVisible();
  await expect(page.getByRole('region', { name: 'جدول دسته‌بندی‌ها' })).toBeVisible();
  for (const heading of ['ردیف', 'تصویر', 'نام', 'سطح', 'زمان ایجاد', 'زیر‌دسته‌ها', 'عملیات']) {
    await expect(page.getByRole('columnheader', { name: heading })).toBeVisible();
  }
  await page.getByRole('button', { name: 'نمایش زیر‌دسته‌های پوشاک' }).click();
  await expect(page.getByText('مانتو')).toBeVisible();
  await page.getByRole('button', { name: 'عملیات دسته‌بندی پوشاک' }).click();
  const categoryActions = page.getByRole('dialog', { name: 'عملیات پوشاک' });
  await expect(categoryActions).toBeVisible();
  await categoryActions.getByRole('button', { name: 'ویرایش' }).click();
  const editDialog = page.getByRole('dialog', { name: 'ویرایش دسته‌بندی' });
  await expect(editDialog).toBeVisible();
  await expect(editDialog.getByRole('textbox', { name: 'نام دسته‌بندی' })).toHaveValue('پوشاک');
  await editDialog.getByRole('button', { name: 'انصراف' }).click();
  await expect(editDialog).toBeHidden();
  await page.locator('.ant-pagination-item-2').click();
  await expect(page).toHaveURL('/categories?page=2');
  await expect(page.getByText('دسته‌بندی 16')).toBeVisible();
  await page.locator('.ant-pagination-item-1').click();
  await expect(page).toHaveURL('/categories?page=1');
  for (const width of [375, 768, 1280, 1536]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.getByRole('region', { name: 'جدول دسته‌بندی‌ها' })).toBeVisible();
    const pageHasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(pageHasHorizontalOverflow).toBe(false);
  }
  await expect(page.getByRole('link', { name: 'مدیریت دسته‌بندی‌ها' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(homeLink).not.toHaveAttribute('aria-current', 'page');

  const productsLink = page.getByRole('link', { name: 'مدیریت محصولات' });
  await productsLink.click();
  await expect(page).toHaveURL('/products');
  await expect(
    page.getByRole('heading', { level: 2, name: 'مدیریت محصولات' }),
  ).toBeVisible();
  await expect(page.getByRole('region', { name: 'جدول محصولات' })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'ردیف' })).toBeVisible();
  const firstProductRow = page
    .getByRole('row')
    .filter({ has: page.getByRole('rowheader', { name: /پیراهن لینن/ }) });
  await expect(firstProductRow).toBeVisible();
  await expect(firstProductRow.getByRole('cell', { name: '۱', exact: true })).toBeVisible();
  await expect(firstProductRow.getByRole('cell', { name: 'پیراهن', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'افزودن محصول' }).click();
  const createProductDialog = page.getByRole('dialog', { name: 'ایجاد محصول' });
  await expect(createProductDialog).toBeVisible();
  await expect(createProductDialog.getByRole('textbox', { name: 'نام محصول' })).toBeFocused();
  await expect(createProductDialog.getByRole('combobox', { name: 'سایز' })).toBeEnabled();
  await expect(createProductDialog.getByRole('combobox', { name: 'رنگ' })).toBeEnabled();
  await expect(createProductDialog.getByRole('spinbutton', { name: 'موجودی اولیه' })).toHaveValue('');
  await expect(createProductDialog.getByRole('textbox', { name: 'توضیحات (اختیاری)' })).toHaveAttribute(
    'maxlength',
    '200',
  );
  const priceInput = createProductDialog.getByRole('textbox', { name: 'قیمت اصلی (ریال)' });
  await priceInput.fill('1200000');
  await expect(priceInput).toHaveValue('1,200,000');
  await createProductDialog.getByRole('button', { name: 'انصراف' }).click();
  await expect(createProductDialog).toBeHidden();
  await page.locator('.ant-pagination-item-2').click();
  await expect(page).toHaveURL('/products?page=2');
  await expect(page.getByText('محصول 16')).toBeVisible();
  await expect(page.getByRole('cell', { name: '۱۶' })).toBeVisible();
  for (const width of [375, 768, 1280, 1536]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.getByRole('region', { name: 'جدول محصولات' })).toBeVisible();
    const pageHasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(pageHasHorizontalOverflow).toBe(false);
  }
  await expect(productsLink).toHaveAttribute('aria-current', 'page');
  await expect(homeLink).not.toHaveAttribute('aria-current', 'page');

  const accessibility = await new AxeBuilder({ page }).analyze();
  const seriousViolations = accessibility.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  );
  expect(seriousViolations).toEqual([]);
});
