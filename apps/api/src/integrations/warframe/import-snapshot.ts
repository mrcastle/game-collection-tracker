import { inArray, sql } from 'drizzle-orm';

import { loadEnv } from '../../config/env.ts';
import { connectDatabase, type Database } from '../../db/client.ts';
import { items, itemSources, locations } from '../../db/schema/catalog.ts';
import { categories, games, sections } from '../../db/schema/games.ts';

import { type ImportData, mapMods } from './map-mods.ts';
import { readSnapshot } from './snapshot.ts';

/** Keeps each insert well under the Postgres limit of 65,535 parameters. */
const CHUNK_SIZE = 1000;

function chunk<T>(rows: T[]): T[][] {
  const chunks: T[][] = [];
  for (let start = 0; start < rows.length; start += CHUNK_SIZE) {
    chunks.push(rows.slice(start, start + CHUNK_SIZE));
  }
  return chunks;
}

function requireId(ids: Map<string, number>, key: string): number {
  const id = ids.get(key);
  if (id === undefined) throw new Error(`No saved row for "${key}"`);
  return id;
}

/** Writes the mapped data in one transaction. Running it again updates rows in place. */
export async function importWarframe(db: Database, data: ImportData): Promise<void> {
  await db.transaction(async (tx) => {
    const [game] = await tx
      .insert(games)
      .values({ slug: 'warframe', name: 'Warframe' })
      .onConflictDoUpdate({ target: games.slug, set: { name: sql`excluded.name` } })
      .returning({ id: games.id });
    if (!game) throw new Error('Game upsert returned no row');
    const gameId = game.id;

    const [category] = await tx
      .insert(categories)
      .values({ gameId, slug: 'mods', name: 'Mods' })
      .onConflictDoUpdate({
        target: [categories.gameId, categories.slug],
        set: { name: sql`excluded.name` },
      })
      .returning({ id: categories.id });
    if (!category) throw new Error('Category upsert returned no row');

    const sectionRows = await tx
      .insert(sections)
      .values(data.sections.map((section) => ({ gameId, ...section })))
      .onConflictDoUpdate({
        target: [sections.gameId, sections.slug],
        set: { name: sql`excluded.name`, releasedOn: sql`excluded.released_on` },
      })
      .returning({ id: sections.id, slug: sections.slug });
    const sectionIds = new Map(sectionRows.map((row) => [row.slug, row.id]));

    const locationIds = new Map<string, number>();
    for (const rows of chunk(data.locations)) {
      const saved = await tx
        .insert(locations)
        .values(rows.map((location) => ({ gameId, ...location })))
        .onConflictDoUpdate({
          target: [locations.gameId, locations.name],
          set: { type: sql`excluded.type` },
        })
        .returning({ id: locations.id, name: locations.name });
      for (const row of saved) locationIds.set(row.name, row.id);
    }

    const itemIds = new Map<string, number>();
    for (const rows of chunk(data.items)) {
      const saved = await tx
        .insert(items)
        .values(
          rows.map((item) => ({
            gameId,
            categoryId: category.id,
            sectionId: item.sectionSlug ? requireId(sectionIds, item.sectionSlug) : null,
            externalId: item.externalId,
            name: item.name,
            attributes: item.attributes,
          })),
        )
        .onConflictDoUpdate({
          target: [items.gameId, items.externalId],
          set: {
            categoryId: sql`excluded.category_id`,
            sectionId: sql`excluded.section_id`,
            name: sql`excluded.name`,
            attributes: sql`excluded.attributes`,
          },
        })
        .returning({ id: items.id, externalId: items.externalId });
      for (const row of saved) itemIds.set(row.externalId, row.id);
    }

    const sourceRows = data.items.flatMap((item) =>
      [...item.sources].map(([location, chance]) => ({
        itemId: requireId(itemIds, item.externalId),
        locationId: requireId(locationIds, location),
        chance,
      })),
    );
    for (const ids of chunk([...itemIds.values()])) {
      await tx.delete(itemSources).where(inArray(itemSources.itemId, ids));
    }
    for (const rows of chunk(sourceRows)) {
      await tx.insert(itemSources).values(rows);
    }
  });
}

if (import.meta.main) {
  const data = mapMods(await readSnapshot('Mods.json'));
  const { db, close } = connectDatabase(loadEnv().DATABASE_URL);
  try {
    await importWarframe(db, data);
    console.log(
      `Imported ${data.items.length} mods, ${data.sections.length} sections, ${data.locations.length} locations.`,
    );
  } finally {
    await close();
  }
}
