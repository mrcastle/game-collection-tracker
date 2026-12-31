import { sql } from 'drizzle-orm';
import type { TestProject } from 'vitest/node';

import { connectDatabase } from '../db/client.ts';
import { migrateDatabase } from '../db/migrate.ts';

import { testDatabaseUrl } from './test-database.ts';

/** Brings the test database to the latest schema and clears data from earlier runs. */
export default async function setup(project: TestProject): Promise<void> {
  const url = testDatabaseUrl(project.config.env);
  await migrateDatabase(url);
  const { db, close } = connectDatabase(url);
  try {
    await db.execute(sql`truncate games, collection_entries restart identity cascade`);
  } finally {
    await close();
  }
}
