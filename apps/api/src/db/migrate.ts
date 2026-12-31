import { migrate } from 'drizzle-orm/node-postgres/migrator';

import type { Database } from './client.ts';
import { MIGRATIONS_FOLDER } from './migrations-folder.ts';
import { seedLocalUser } from './seed-local-user.ts';

/** Applies all pending migrations, then makes sure the local user exists. */
export async function migrateDatabase(db: Database): Promise<void> {
  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
  await seedLocalUser(db);
}
