const TEHRAN_TIME_ZONE = 'Asia/Tehran';

const DELIVERY_DAY_START_OFFSET = 2;
const DELIVERY_DAY_COUNT = 9;

const persianDateFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: TEHRAN_TIME_ZONE,
});

const gregorianDateFormatter = new Intl.DateTimeFormat('en-US-u-ca-gregory', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: TEHRAN_TIME_ZONE,
});

interface DeliveryDay {
  readonly date: string;
  readonly formattedDate: string;
  readonly weekday: string;
}

function readDatePart(parts: readonly Intl.DateTimeFormatPart[], type: string): string {
  return parts.find((part) => part.type === type)?.value ?? '';
}

// تاریخ امروز تهران را به نیمروز UTC پایدار تبدیل و گزینه‌های دو تا ده روز آینده را تولید می‌کند.
export function createDeliveryDays(now: Date): readonly DeliveryDay[] {
  const todayParts = gregorianDateFormatter.formatToParts(now);
  const tehranTodayAtNoon = new Date(
    Date.UTC(
      Number(readDatePart(todayParts, 'year')),
      Number(readDatePart(todayParts, 'month')) - 1,
      Number(readDatePart(todayParts, 'day')),
      12,
    ),
  );

  return Array.from({ length: DELIVERY_DAY_COUNT }, (_, index) => {
    const date = new Date(tehranTodayAtNoon);
    date.setUTCDate(date.getUTCDate() + DELIVERY_DAY_START_OFFSET + index);
    const persianParts = persianDateFormatter.formatToParts(date);
    const gregorianParts = gregorianDateFormatter.formatToParts(date);
    const year = readDatePart(gregorianParts, 'year');
    const month = readDatePart(gregorianParts, 'month');
    const day = readDatePart(gregorianParts, 'day');

    return {
      date: `${year}-${month}-${day}`,
      weekday: readDatePart(persianParts, 'weekday'),
      formattedDate: `${readDatePart(persianParts, 'day')} ${readDatePart(persianParts, 'month')}`,
    };
  });
}
