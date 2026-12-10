import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

// فایل مصرف‌کننده را مستقل از پوشه اجرای فرمان، از ریشه Storefront می‌خواند.
function readStorefrontSource(relativePath: string): string {
  return readFileSync(resolve(__dirname, '..', '..', relativePath), 'utf8');
}

void test('فیلدهای اصلی الزامی و واحد اختیاری است', () => {
  const schemaSource = readStorefrontSource(
    'features/(profile)/address/schemas/customer-address-schema.ts',
  );

  for (const field of ['provinceId', 'cityId', 'addressLine'] as const) {
    assert.match(schemaSource, new RegExp(`${field}: (?:requiredText|locationId)\\(`, 'u'));
  }
  assert.match(schemaSource, /title,/u);
  assert.match(schemaSource, /plaque: numericText\('پلاک', 20\)/u);
  assert.match(schemaSource, /postalCode,/u);
  assert.match(schemaSource, /unit: optionalUnit/u);
  assert.match(schemaSource, /\.transform\(\(value\) => value \|\| undefined\)[\s\S]*\.optional\(\)/u);
});

void test('عنوان، پلاک، واحد و کدپستی را با قرارداد محلی پیش از ارسال محدود می‌کند', () => {
  const schemaSource = readStorefrontSource(
    'features/(profile)/address/schemas/customer-address-schema.ts',
  );

  assert.match(schemaSource, /PERSIAN_TITLE_PATTERN/u);
  assert.match(schemaSource, /عنوان آدرس فقط می‌تواند شامل حروف فارسی، عدد و فاصله باشد/u);
  assert.match(schemaSource, /numericText\('پلاک', 20\)/u);
  assert.match(schemaSource, /numericText\('واحد', 20\)/u);
  assert.match(schemaSource, /\.transform\(toEnglishDigits\)/u);
  assert.match(schemaSource, /regex\(\/\^\[0-9\]\{10\}\$\/u/u);
});

void test('نشانی مشکوک را پیش از درخواست رد و همه ورودی‌ها را خالی می‌کند', () => {
  const formSource = readStorefrontSource(
    'features/(profile)/address/components/customer-address-form.tsx',
  );

  assert.match(formSource, /validatePlainText\(form\.getValues\('addressLine'\)\)/u);
  assert.match(formSource, /form\.reset\(EMPTY_ADDRESS_FORM_VALUES\)/u);
  assert.match(formSource, /toast\.error\('نشانی شامل محتوای غیرمجاز است\.'\)/u);
  assert.match(formSource, /form\.setFocus\('addressLine'\)/u);
});

void test('payload ثبت و ویرایش فقط مقادیر معتبر قرارداد را نگه می‌دارد', () => {
  const payloadSource = readStorefrontSource(
    'features/(profile)/address/customer-address-payload.ts',
  );

  assert.match(payloadSource, /customerAddressCreateSchema\.parse\(values\)/u);
  for (const field of [
    'title',
    'provinceId',
    'cityId',
    'addressLine',
    'plaque',
    'postalCode',
  ] as const) {
    assert.match(payloadSource, new RegExp(`${field}: parsedValues\\.${field}`, 'u'));
    assert.match(
      payloadSource,
      new RegExp(`values\\.${field} === undefined \\? \\{\\} : \\{ ${field}: values\\.${field} \\}`),
    );
  }
  assert.match(payloadSource, /parsedValues\.unit === undefined \? \{\} : \{ unit: parsedValues\.unit \}/u);
  assert.match(payloadSource, /values\.unit === undefined \? \{\} : \{ unit: values\.unit \}/u);
});

void test('تغییر استان، شهر قبلی را reset می‌کند', () => {
  const formSource = readStorefrontSource(
    'features/(profile)/address/components/customer-address-form.tsx',
  );

  assert.match(
    formSource,
    /onValueChange=\{\(value\) => \{[\s\S]*field\.onChange\(value\);[\s\S]*form\.setValue\('cityId', '', \{ shouldValidate: true, shouldDirty: true \}\)/u,
  );
});

void test('جریان اصلی مودال‌ها فقط پس از موفقیت می‌بندد و لیست را invalidate می‌کند', () => {
  const registrySource = readStorefrontSource(
    'features/(profile)/address/components/modal-registry.ts',
  );
  const formModalSource = readStorefrontSource(
    'features/(profile)/address/components/modals/customer-address-modal.tsx',
  );
  const deleteModalSource = readStorefrontSource(
    'features/(profile)/address/components/delete-customer-address-modal.tsx',
  );
  const createHookSource = readStorefrontSource(
    'features/(profile)/address/hooks/use-create-customer-address.ts',
  );
  const deleteHookSource = readStorefrontSource(
    'features/(profile)/address/hooks/use-delete-customer-address.ts',
  );
  const senderSource = readStorefrontSource('hooks/rq_hooks/use-rq-sender.ts');

  assert.match(registrySource, /CustomerAddressModal/u);
  assert.match(registrySource, /DeleteCustomerAddressModal/u);
  assert.match(formModalSource, /await (?:updateAddress|createAddress)\.mutateAsync/u);
  assert.match(formModalSource, /hideCustomerAddressModal\(\);[\s\S]*catch/u);
  assert.match(deleteModalSource, /if \(deletionPending\) return;/u);
  assert.match(deleteModalSource, /await deleteAddress\.mutateAsync\(address\.id\);[\s\S]*hideDeleteCustomerAddressModal\(\);[\s\S]*catch/u);
  assert.match(createHookSource, /invalidateQueryKeys: \[addressKeys\.list\(\)\]/u);
  assert.match(deleteHookSource, /invalidateQueryKeys: \[addressKeys\.list\(\)\]/u);
  assert.match(senderSource, /await Promise\.all\([\s\S]*queryClient\.invalidateQueries/u);
});

void test('انتخاب پیش‌فرض از کارت پروفایل به مسیر امن اختصاصی می‌رود و حذف پیش‌فرض نمایش داده نمی‌شود', () => {
  const cardSource = readStorefrontSource('features/shared/components/customer-address-card.tsx');
  const profileSource = readStorefrontSource(
    'features/(profile)/address/components/profile-addresses.tsx',
  );
  const hookSource = readStorefrontSource(
    'features/(profile)/address/hooks/use-set-default-customer-address.ts',
  );

  assert.match(cardSource, /address\.isDefault \? 'border-nice-green' : 'border-border'/u);
  assert.match(cardSource, /!address\.isDefault \? \(/u);
  assert.match(profileSource, /onSelectDefault=\{\(addressId\) => setDefaultAddress\.mutate\(addressId\)\}/u);
  assert.match(hookSource, /method: 'patch'/u);
  assert.match(hookSource, /ApiRoutes\.customerAddresses\.setDefault\(addressId\)/u);
  assert.match(hookSource, /invalidateQueryKeys: \[addressKeys\.list\(\)\]/u);
});

void test('انتخاب آدرس Checkout مستقل از ترجیح پروفایل و فقط با شناسه انجام می‌شود', () => {
  const cardSource = readStorefrontSource('features/shared/components/customer-address-card.tsx');
  const selectedAddressSource = readStorefrontSource(
    'features/(checkout)/shopping/components/subsets/default-address.tsx',
  );
  const modalSource = readStorefrontSource(
    'features/(checkout)/shopping/components/modals/change-customer-address-modal.tsx',
  );
  const modalContainerSource = readStorefrontSource(
    'providers/storefront-modal-container.tsx',
  );

  assert.match(cardSource, /aria-label="تغییر آدرس ارسال"/u);
  assert.match(cardSource, /onClick=\{onChangeAddress\}/u);
  assert.match(selectedAddressSource, /state\.shippingAddressId/u);
  assert.match(selectedAddressSource, /address\.id === shippingAddressId/u);
  assert.match(selectedAddressSource, /selectShippingAddress\(defaultAddress\.id\)/u);
  assert.match(
    selectedAddressSource,
    /shippingAddressId !== null && !selectedAddress[\s\S]*selectShippingAddress\(null\)/u,
  );
  assert.match(modalSource, /addresses\.some\(\(address\) => address\.id === addressId\)/u);
  assert.match(modalSource, /selectShippingAddress\(addressId\);/u);
  assert.doesNotMatch(modalSource, /useSetDefaultCustomerAddress|setDefaultAddress/u);
  assert.match(modalContainerSource, /\.\.\.shoppingModalRegistrations/u);
});
