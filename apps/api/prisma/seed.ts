import { readFile } from 'node:fs/promises';

import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient, type Prisma } from '../src/generated/prisma/client.ts';

interface LocationRecord {
  readonly id: string;
  readonly name: string;
}

interface CityRecord extends LocationRecord {
  readonly provinceId: string;
}

interface LocationDataset {
  readonly provinces: readonly LocationRecord[];
  readonly cities: readonly CityRecord[];
}

const IRAN_LOCATION_SOURCE = Object.freeze({
  dataset: 'sajaddp/list-of-cities-in-Iran',
  datasetVersion: '3.1.2',
  datasetUrl: 'https://github.com/sajaddp/list-of-cities-in-Iran/tree/v3.1.2',
  officialSource: 'Iran administrative divisions workbook, offical/list.xlsx',
  officialSourceYear: 1404,
  officialSourceSha256: 'e58107e6d478366f98042c3f25b2f27032363976f0ce25dab91fc55ea03ad1df',
  officialSourceUrl:
    'https://github.com/sajaddp/list-of-cities-in-Iran/blob/v3.1.2/offical/list.xlsx',
  projection: 'provinces + cities-filtered (real cities; urban zones excluded)',
  retrievedAt: '2026-12-05',
});

const databaseUrl = process.env.DATABASE_URL;
if (typeof databaseUrl !== 'string' || databaseUrl.length === 0) {
  throw new Error('DATABASE_URL is required to seed reference locations.');
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });

// فایل نسخه‌بندی‌شده را نسبت به خود seed می‌خواند تا اجرا به working directory وابسته نباشد.
async function readLocations(): Promise<LocationDataset> {
  const contents = await readFile(new URL('./data/iran-locations-1404.json', import.meta.url), 'utf8');
  return JSON.parse(contents) as LocationDataset;
}

// عملیات‌ها را در تراکنش‌های محدود اجرا می‌کند تا seed بزرگ، اتصال پایگاه‌داده را اشباع نکند.
async function inBatches<T>(
  records: readonly T[],
  operation: (record: T) => Prisma.PrismaPromise<unknown>,
): Promise<void> {
  const batchSize = 100;
  for (let index = 0; index < records.length; index += batchSize) {
    await prisma.$transaction(records.slice(index, index + batchSize).map(operation));
  }
}

// شناسه‌های پایدار باعث می‌شوند اجرای دوباره، نام و وابستگی رکورد را به‌روزرسانی کند و ردیف تکراری نسازد.
async function seedLocations(): Promise<void> {
  const locations = await readLocations();

  await inBatches(locations.provinces, (province) =>
    prisma.province.upsert({
      where: { id: province.id },
      create: province,
      update: { name: province.name },
    }),
  );

  await inBatches(locations.cities, (city) =>
    prisma.city.upsert({
      where: { id: city.id },
      create: city,
      update: { name: city.name, provinceId: city.provinceId },
    }),
  );

  console.info(
    `Seeded ${locations.provinces.length} provinces and ${locations.cities.length} cities from dataset ${IRAN_LOCATION_SOURCE.datasetVersion} (official year ${IRAN_LOCATION_SOURCE.officialSourceYear}).`,
  );
}

seedLocations()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
