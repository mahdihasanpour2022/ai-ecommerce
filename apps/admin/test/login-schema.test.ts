import assert from 'node:assert/strict';
import test from 'node:test';
import { mobileLoginSchema, otpLoginSchema } from '../features/login/schemas/login-schema';

void test('normalizes Backend-supported Iranian mobile and OTP digit forms', () => {
  for (const mobile of ['09217101700', '۰۹۲۱۷۱۰۱۷۰۰', '٠٩٢١٧١٠١٧٠٠', '+989217101700', '00989217101700']) {
    assert.deepEqual(mobileLoginSchema.parse({ mobile }), { mobile: '+989217101700' });
  }
  assert.deepEqual(otpLoginSchema.parse({ code: '۱۲۳۴۵۶' }), { code: '123456' });
});

void test('rejects malformed mobile and non-six-digit OTP values', () => {
  for (const mobile of ['', '9217101700', '0921710170', '0912 123 4567']) {
    assert.equal(mobileLoginSchema.safeParse({ mobile }).success, false, mobile);
  }
  for (const code of ['', '12345', '1234567', '12a456']) {
    assert.equal(otpLoginSchema.safeParse({ code }).success, false, code);
  }
});
