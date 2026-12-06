import { resolve } from 'node:path';

import { defineConfig, env } from 'prisma/config';

const seedPath = resolve(__dirname, 'prisma/seed.ts');

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: `tsx "${seedPath}"`,
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
});
