const JALALI_YEAR_BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192,
  2262, 2324, 2394, 2456, 3178,
] as const;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/u;

interface CalendarDate {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

interface JalaliYearDetails {
  readonly gregorianYear: number;
  readonly leap: number;
  readonly marchDay: number;
}

function divide(value: number, divisor: number): number {
  return Math.trunc(value / divisor);
}

function modulo(value: number, divisor: number): number {
  return value - divide(value, divisor) * divisor;
}

function parseCalendarDate(value: string): CalendarDate {
  const match = DATE_PATTERN.exec(value);
  if (!match) throw new RangeError('Date must use the YYYY-MM-DD format.');

  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

function formatCalendarDate({ year, month, day }: CalendarDate): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function isGregorianLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function assertValidGregorianDate({ year, month, day }: CalendarDate): void {
  const monthLengths = [31, isGregorianLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > (monthLengths[month - 1] ?? 0)) {
    throw new RangeError('Gregorian date is outside the supported calendar range.');
  }
}

// شکست‌های چرخهٔ جلالی را به روز آغاز سال و وضعیت کبیسهٔ همان سال تبدیل می‌کند.
function calculateJalaliYear(year: number): JalaliYearDetails {
  const firstBreak = JALALI_YEAR_BREAKS[0];
  const lastBreak = JALALI_YEAR_BREAKS.at(-1) ?? 3178;
  if (year < firstBreak || year >= lastBreak) {
    throw new RangeError('Jalali year is outside the supported calendar range.');
  }

  const gregorianYear = year + 621;
  let jalaliLeapDays = -14;
  let previousBreak: number = firstBreak;
  let currentBreak: number = JALALI_YEAR_BREAKS[1];
  let jump = 0;

  for (let index = 1; index < JALALI_YEAR_BREAKS.length; index += 1) {
    currentBreak = JALALI_YEAR_BREAKS[index] ?? lastBreak;
    jump = currentBreak - previousBreak;
    if (year < currentBreak) break;
    jalaliLeapDays += divide(jump, 33) * 8 + divide(modulo(jump, 33), 4);
    previousBreak = currentBreak;
  }

  let yearsSinceBreak = year - previousBreak;
  jalaliLeapDays +=
    divide(yearsSinceBreak, 33) * 8 + divide(modulo(yearsSinceBreak, 33) + 3, 4);
  if (modulo(jump, 33) === 4 && jump - yearsSinceBreak === 4) jalaliLeapDays += 1;

  const gregorianLeapDays =
    divide(gregorianYear, 4) - divide((divide(gregorianYear, 100) + 1) * 3, 4) - 150;
  const marchDay = 20 + jalaliLeapDays - gregorianLeapDays;

  if (jump - yearsSinceBreak < 6) {
    yearsSinceBreak =
      yearsSinceBreak - jump + divide(jump + 4, 33) * 33;
  }
  let leap = modulo(modulo(yearsSinceBreak + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;

  return { gregorianYear, leap, marchDay };
}

function assertValidJalaliDate({ year, month, day }: CalendarDate): void {
  if (year < 1 || month < 1 || month > 12 || day < 1) {
    throw new RangeError('Jalali date is outside the supported calendar range.');
  }
  let maximumDay = month <= 6 ? 31 : 30;
  if (month === 12 && calculateJalaliYear(year).leap !== 0) maximumDay = 29;
  if (day > maximumDay) {
    throw new RangeError('Jalali date is outside the supported calendar range.');
  }
}

function gregorianToDayNumber({ year, month, day }: CalendarDate): number {
  let dayNumber =
    divide((year + divide(month - 8, 6) + 100_100) * 1461, 4) +
    divide(153 * modulo(month + 9, 12) + 2, 5) +
    day -
    34_840_408;
  dayNumber -=
    divide(divide(year + 100_100 + divide(month - 8, 6), 100) * 3, 4) - 752;
  return dayNumber;
}

function dayNumberToGregorian(dayNumber: number): CalendarDate {
  let adjustedDayNumber = 4 * dayNumber + 139_361_631;
  adjustedDayNumber +=
    divide(divide(4 * dayNumber + 183_187_720, 146_097) * 3, 4) * 4 - 3908;
  const intermediate = divide(modulo(adjustedDayNumber, 1461), 4) * 5 + 308;
  const day = divide(modulo(intermediate, 153), 5) + 1;
  const month = modulo(divide(intermediate, 153), 12) + 1;
  const year = divide(adjustedDayNumber, 1461) - 100_100 + divide(8 - month, 6);
  return { year, month, day };
}

function jalaliToDayNumber({ year, month, day }: CalendarDate): number {
  const { gregorianYear, marchDay } = calculateJalaliYear(year);
  return (
    gregorianToDayNumber({ year: gregorianYear, month: 3, day: marchDay }) +
    (month - 1) * 31 -
    divide(month, 7) * (month - 7) +
    day -
    1
  );
}

function dayNumberToJalali(dayNumber: number): CalendarDate {
  const gregorianDate = dayNumberToGregorian(dayNumber);
  let year = gregorianDate.year - 621;
  const yearDetails = calculateJalaliYear(year);
  const firstFarvardinDayNumber = gregorianToDayNumber({
    year: gregorianDate.year,
    month: 3,
    day: yearDetails.marchDay,
  });
  let elapsedDays = dayNumber - firstFarvardinDayNumber;

  if (elapsedDays >= 0) {
    if (elapsedDays <= 185) {
      return {
        year,
        month: 1 + divide(elapsedDays, 31),
        day: modulo(elapsedDays, 31) + 1,
      };
    }
    elapsedDays -= 186;
  } else {
    year -= 1;
    elapsedDays += 179;
    if (yearDetails.leap === 1) elapsedDays += 1;
  }

  return {
    year,
    month: 7 + divide(elapsedDays, 30),
    day: modulo(elapsedDays, 30) + 1,
  };
}

// تاریخ میلادی استاندارد را بدون وابستگی به timezone به تاریخ جلالی استاندارد تبدیل می‌کند.
export function gregorianToJalali(value: string): string {
  const gregorianDate = parseCalendarDate(value);
  assertValidGregorianDate(gregorianDate);
  return formatCalendarDate(dayNumberToJalali(gregorianToDayNumber(gregorianDate)));
}

// تاریخ جلالی استاندارد را پس از اعتبارسنجی روزهای ماه و کبیسه به تاریخ میلادی تبدیل می‌کند.
export function jalaliToGregorian(value: string): string {
  const jalaliDate = parseCalendarDate(value);
  assertValidJalaliDate(jalaliDate);
  return formatCalendarDate(dayNumberToGregorian(jalaliToDayNumber(jalaliDate)));
}
