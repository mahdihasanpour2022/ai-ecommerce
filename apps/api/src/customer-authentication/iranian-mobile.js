const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
// قالب‌های پذیرفته‌شده موبایل ایران را به مقدار canonical یکسان تبدیل می‌کند.
export function normalizeIranianMobile(value) {
    const normalizedDigits = value
        .trim()
        .replace(/[۰-۹]/gu, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
        .replace(/[٠-٩]/gu, (digit) => String(ARABIC_DIGITS.indexOf(digit)));
    if (/^09\d{9}$/u.test(normalizedDigits))
        return `+98${normalizedDigits.slice(1)}`;
    if (/^00989\d{9}$/u.test(normalizedDigits))
        return `+${normalizedDigits.slice(2)}`;
    if (/^\+989\d{9}$/u.test(normalizedDigits))
        return normalizedDigits;
    return null;
}
