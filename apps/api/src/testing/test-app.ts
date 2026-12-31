import { readFile } from 'node:fs/promises';

import { sql } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';

import { buildApp } from '../app.ts';
import { connectDatabase, type DatabaseConnection } from '../db/client.ts';
import { importWarframe } from '../integrations/warframe/import-snapshot.ts';
import { mapMods } from '../integrations/warframe/map-mods.ts';

import { testDatabaseUrl } from './test-database.ts';

export interface TestApp {
  app: FastifyInstance;
  connection: DatabaseConnection;
  itemId: (name: string) => Promise<number>;
  clearCollection: () => Promise<void>;
  close: () => Promise<void>;
}

/** Builds the API against the test database, loaded with the fixture mods. */
export async function createTestApp(): Promise<TestApp> {
  const connection = connectDatabase(testDatabaseUrl());
  const fixture: unknown = JSON.parse(
    await readFile(new URL('fixture-mods.json', import.meta.url), 'utf8'),
  );
  await importWarframe(connection.db, mapMods(fixture));
  const app = await buildApp({ db: connection.db });

  return {
    app,
    connection,
    itemId: async (name) => {
      const result = await connection.db.execute<{ id: number }>(
        sql`select id from items where name = ${name}`,
      );
      const id = result.rows[0]?.id;
      if (id === undefined) throw new Error(`No fixture item named ${name}`);
      return id;
    },
    clearCollection: async () => {
      await connection.db.execute(sql`delete from collection_entries`);
    },
    close: async () => {
      await app.close();
      await connection.close();
    },
  };
}
