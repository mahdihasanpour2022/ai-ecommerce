import assert from 'node:assert/strict';
import test from 'node:test';
import {
  gregorianToJalali,
  jalaliToGregorian,
} from '../utils/calendarDateConverter';

void test('Gregorian and Jalali dates convert in both directions', () => {
  assert.equal(gregorianToJalali('2024-03-20'), '1403-01-01');
  assert.equal(gregorianToJalali('2026-12-12'), '1405-09-21');
  assert.equal(jalaliToGregorian('1403-01-01'), '2024-03-20');
  assert.equal(jalaliToGregorian('1405-09-21'), '2026-12-12');
});

void test('Calendar conversion rejects malformed and impossible dates', () => {
  assert.throws(() => gregorianToJalali('2025-02-29'), RangeError);
  assert.throws(() => jalaliToGregorian('1402-12-30'), RangeError);
  assert.throws(() => gregorianToJalali('2026/12/12'), RangeError);
});

void test('Calendar conversion preserves supported dates through a round trip', () => {
  for (const date of ['2020-02-29', '2025-03-20', '2030-01-01']) {
    assert.equal(jalaliToGregorian(gregorianToJalali(date)), date);
  }
});
