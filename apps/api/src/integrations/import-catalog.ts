import type { AttributeDefinition, LocationType } from '@gct/contracts/games';
import type { AttributeValue, Section } from '@gct/contracts/items';
import { eq, inArray, sql } from 'drizzle-orm';

import type { Database } from '#db/client.ts';
import { type ItemLink, items, itemSources, locations } from '#db/schema/catalog.ts';
import {
  categories,
  categoryAttributes,
  games,
  locationTypes,
  sections,
} from '#db/schema/games.ts';

/** One game's catalog in a source-neutral shape. Each game integration maps its data to this. */
export interface CatalogImport {
  game: { slug: string; name: string; attribution: string };
  categories: {
    slug: string;
    name: string;
    attributes: AttributeDefinition[];
  }[];
  locationTypes: LocationType[];
  sections: Section[];
  locations: { name: string; type: string }[];
  items: {
    externalId: string;
    name: string;
    category: string;
    sectionSlug: string | null;
    attributes: Record<string, AttributeValue>;
    links: ItemLink[];
    /** Drop chance in percent, by location name. */
    sources: Map<string, number>;
  }[];
}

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

/** Writes a catalog in one transaction. Running it again updates rows in place. */
export async function importCatalog(db: Database, data: CatalogImport): Promise<void> {
  await db.transaction(async (tx) => {
    const [game] = await tx
      .insert(games)
      .values(data.game)
      .onConflictDoUpdate({
        target: games.slug,
        set: { name: sql`excluded.name`, attribution: sql`excluded.attribution` },
      })
      .returning({ id: games.id });
    if (!game) throw new Error('Game upsert returned no row');
    const gameId = game.id;

    const categoryIds = new Map<string, number>();
    for (const [position, category] of data.categories.entries()) {
      const [saved] = await tx
        .insert(categories)
        .values({ gameId, slug: category.slug, name: category.name, position })
        .onConflictDoUpdate({
          target: [categories.gameId, categories.slug],
          set: { name: sql`excluded.name`, position: sql`excluded.position` },
        })
        .returning({ id: categories.id });
      if (!saved) throw new Error(`Category upsert returned no row for "${category.slug}"`);
      categoryIds.set(category.slug, saved.id);

      // Definitions are replaced, so a removed attribute does not linger.
      await tx.delete(categoryAttributes).where(eq(categoryAttributes.categoryId, saved.id));
      if (category.attributes.length > 0) {
        await tx.insert(categoryAttributes).values(
          category.attributes.map((attribute, index) => ({
            categoryId: saved.id,
            position: index,
            ...attribute,
          })),
        );
      }
    }

    const typeRows = await tx
      .insert(locationTypes)
      .values(data.locationTypes.map((type, position) => ({ gameId, position, ...type })))
      .onConflictDoUpdate({
        target: [locationTypes.gameId, locationTypes.slug],
        set: { name: sql`excluded.name`, position: sql`excluded.position` },
      })
      .returning({ id: locationTypes.id, slug: locationTypes.slug });
    const typeIds = new Map(typeRows.map((row) => [row.slug, row.id]));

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
        .values(
          rows.map((location) => ({
            gameId,
            name: location.name,
            locationTypeId: requireId(typeIds, location.type),
          })),
        )
        .onConflictDoUpdate({
          target: [locations.gameId, locations.name],
          set: { locationTypeId: sql`excluded.location_type_id` },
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
            categoryId: requireId(categoryIds, item.category),
            sectionId: item.sectionSlug ? requireId(sectionIds, item.sectionSlug) : null,
            externalId: item.externalId,
            name: item.name,
            attributes: item.attributes,
            links: item.links,
          })),
        )
        .onConflictDoUpdate({
          target: [items.gameId, items.externalId],
          set: {
            categoryId: sql`excluded.category_id`,
            sectionId: sql`excluded.section_id`,
            name: sql`excluded.name`,
            attributes: sql`excluded.attributes`,
            links: sql`excluded.links`,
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
