import assert from 'node:assert/strict';
import test from 'node:test';

import {
  parseCreateCustomerAddressRequest,
  parseUpdateCustomerAddressRequest,
} from '../src/customer-address/customer-address.dto';
import { CustomerAddressError } from '../src/customer-address/customer-address.errors';

const validAddress = {
  title: 'خانه والدین',
  provinceId: 'ce774bf3-6ff3-5387-b040-b45692a138c3',
  cityId: '992e21a7-a400-575a-8e38-3384f21eb8d3',
  addressLine: 'خیابان ولیعصر، کوچه بهار، بن‌بست دوم',
  plaque: '۱۲',
  postalCode: '۱۱۹۳۶۵۳۴۷۱',
  unit: '٣',
} as const;

function rejectsField(body: unknown, field: string): void {
  assert.throws(
    () => parseCreateCustomerAddressRequest(body),
    (error: unknown) =>
      error instanceof CustomerAddressError &&
      error.code === 'VALIDATION_FAILED' &&
      error.details.includes(field),
  );
}

void test('normalizes numeric address fields and accepts the Iranian 10-digit postal format', () => {
  const parsed = parseCreateCustomerAddressRequest(validAddress);

  assert.equal(parsed.plaque, '12');
  assert.equal(parsed.unit, '3');
  assert.equal(parsed.postalCode, '1193653471');
});

void test('accepts Persian letters, digits, and spaces for the address title', () => {
  assert.equal(parseCreateCustomerAddressRequest({ ...validAddress, title: 'خانه ۲' }).title, 'خانه ۲');
  assert.equal(parseCreateCustomerAddressRequest({ ...validAddress, title: 'خانه 2' }).title, 'خانه 2');
  rejectsField({ ...validAddress, title: 'خانه-والدین' }, 'title');
  rejectsField({ ...validAddress, title: 'Home' }, 'title');
});

void test('accepts only digits for plaque and unit and exactly ten digits for postal code', () => {
  rejectsField({ ...validAddress, plaque: '۱۲ الف' }, 'plaque');
  rejectsField({ ...validAddress, unit: 'سوم' }, 'unit');
  rejectsField({ ...validAddress, postalCode: '123456789' }, 'postalCode');
});

void test('rejects executable address content on both create and update boundaries', () => {
  rejectsField({ ...validAddress, addressLine: '<script>alert(1)</script>' }, 'addressLine');
  assert.throws(
    () => parseUpdateCustomerAddressRequest({ addressLine: 'javascript:alert(1)' }),
    (error: unknown) =>
      error instanceof CustomerAddressError && error.details.includes('addressLine'),
  );
});
