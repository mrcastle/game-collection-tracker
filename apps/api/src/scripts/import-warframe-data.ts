import { loadEnv } from '#config/env.ts';
import { connectDatabase } from '#db/client.ts';
import { importCatalog } from '#integrations/import-catalog.ts';
import { mapMods } from '#integrations/warframe/map-mods.ts';
import { readSnapshot } from '#integrations/warframe/snapshot.ts';

const env = loadEnv();
const catalog = mapMods(await readSnapshot(env.DATA_DIR, 'Mods.json'));
const { db, close } = connectDatabase(env.DATABASE_URL);
try {
  await importCatalog(db, catalog);
  console.log(
    `Imported ${catalog.items.length} items, ${catalog.sections.length} sections, ` +
      `${catalog.locations.length} locations.`,
  );
} finally {
  await close();
}
