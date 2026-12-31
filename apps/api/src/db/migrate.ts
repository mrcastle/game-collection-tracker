import { fileURLToPath } from 'node:url';

import { migrate } from 'drizzle-orm/node-postgres/migrator';

import { loadEnv } from '../config/env.ts';

import { connectDatabase } from './client.ts';
import { seedLocalUser } from './seed-local-user.ts';

const migrationsFolder = fileURLToPath(new URL('../../drizzle', import.meta.url));

/** Applies all pending migrations, then makes sure the local user exists. */
export async function migrateDatabase(databaseUrl: string): Promise<void> {
  const { db, close } = connectDatabase(databaseUrl);
  try {
    await migrate(db, { migrationsFolder });
    await seedLocalUser(db);
  } finally {
    await close();
  }
}

if (import.meta.main) {
  await migrateDatabase(loadEnv().DATABASE_URL);
  console.log('Migrations applied.');
}
