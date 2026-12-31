import { defineConfig } from 'drizzle-kit';

import { MIGRATIONS_FOLDER } from './src/db/migrations-folder.ts';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema/*.ts',
  out: MIGRATIONS_FOLDER,
  casing: 'snake_case',
});
