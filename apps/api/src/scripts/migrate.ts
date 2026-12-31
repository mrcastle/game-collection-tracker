import { loadEnv } from '#config/env.ts';
import { connectDatabase } from '#db/client.ts';
import { migrateDatabase } from '#db/migrate.ts';

const { db, close } = connectDatabase(loadEnv().DATABASE_URL);
try {
  await migrateDatabase(db);
  console.log('Migrations applied.');
} finally {
  await close();
}
