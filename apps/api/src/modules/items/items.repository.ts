import type { ItemDetail, ItemSource, ItemSummary, ListItemsQuery } from '@gct/contracts/items';
import type { LocationItem } from '@gct/contracts/locations';
import { and, asc, desc, eq, ilike, inArray, or, sql, type SQL } from 'drizzle-orm';

import type { Database } from '#db/client.ts';
import { items, itemSources, locations } from '#db/schema/catalog.ts';
import { collectionEntries } from '#db/schema/collection.ts';
import { categories, sections } from '#db/schema/games.ts';

const SEARCH_LIMIT = 25;

export interface ItemsRepository {
  list: (gameId: number, userId: string, query: ListItemsQuery) => Promise<ItemSummary[]>;
  /** Finds items by name. Trigram similarity also matches names with small typos. */
  search: (gameId: number, userId: string, query: string) => Promise<ItemSummary[]>;
  get: (gameId: number, userId: string, itemId: number) => Promise<ItemDetail | undefined>;
  listAtLocation: (locationId: number, userId: string) => Promise<LocationItem[]>;
}

const summaryColumns = {
  id: items.id,
  name: items.name,
  category: categories.slug,
  attributes: items.attributes,
  /** Only the detail view sends links, but selecting them here keeps one query shape. */
  links: items.links,
  sectionSlug: sections.slug,
  sectionName: sections.name,
  sectionReleasedOn: sections.releasedOn,
  owned: sql<boolean>`${collectionEntries.itemId} is not null`,
};

const sourceColumns = {
  itemId: itemSources.itemId,
  locationId: locations.id,
  location: locations.name,
  chance: itemSources.chance,
};

/** Item rows joined with their category, section and the user's owned flag. */
function summaryQuery(db: Database, userId: string) {
  return db
    .select(summaryColumns)
    .from(items)
    .innerJoin(categories, eq(categories.id, items.categoryId))
    .leftJoin(sections, eq(sections.id, items.sectionId))
    .leftJoin(
      collectionEntries,
      and(eq(collectionEntries.itemId, items.id), eq(collectionEntries.userId, userId)),
    )
    .$dynamic();
}

type SummaryRow = Awaited<ReturnType<typeof summaryQuery>>[number];

function toSummary(row: SummaryRow, bestSource: ItemSource | undefined): ItemSummary {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    section:
      row.sectionSlug && row.sectionName
        ? { slug: row.sectionSlug, name: row.sectionName, releasedOn: row.sectionReleasedOn }
        : null,
    attributes: row.attributes,
    bestSource: bestSource ?? null,
    owned: row.owned,
  };
}

/** The highest-chance source of each item. */
async function findBestSources(db: Database, itemIds: number[]): Promise<Map<number, ItemSource>> {
  if (itemIds.length === 0) return new Map();
  const rows = await db
    .selectDistinctOn([itemSources.itemId], sourceColumns)
    .from(itemSources)
    .innerJoin(locations, eq(locations.id, itemSources.locationId))
    .where(inArray(itemSources.itemId, itemIds))
    .orderBy(itemSources.itemId, desc(itemSources.chance));
  return new Map(rows.map(({ itemId, ...source }) => [itemId, source]));
}

async function toSummaries(db: Database, rows: SummaryRow[]): Promise<ItemSummary[]> {
  const bestSources = await findBestSources(
    db,
    rows.map((row) => row.id),
  );
  return rows.map((row) => toSummary(row, bestSources.get(row.id)));
}

export function createItemsRepository(db: Database): ItemsRepository {
  return {
    async list(gameId, userId, query) {
      const conditions: SQL[] = [eq(items.gameId, gameId)];
      if (query.category) conditions.push(eq(categories.slug, query.category));
      const rows = await summaryQuery(db, userId)
        .where(and(...conditions))
        .orderBy(asc(items.name));
      return toSummaries(db, rows);
    },

    async search(gameId, userId, query) {
      const rows = await summaryQuery(db, userId)
        .where(
          and(
            eq(items.gameId, gameId),
            or(ilike(items.name, `%${query}%`), sql`${items.name} % ${query}`),
          ),
        )
        .orderBy(desc(sql`similarity(${items.name}, ${query})`), asc(items.name))
        .limit(SEARCH_LIMIT);
      return toSummaries(db, rows);
    },

    async get(gameId, userId, itemId) {
      const [row] = await summaryQuery(db, userId).where(
        and(eq(items.gameId, gameId), eq(items.id, itemId)),
      );
      if (!row) return undefined;

      const sourceRows = await db
        .select(sourceColumns)
        .from(itemSources)
        .innerJoin(locations, eq(locations.id, itemSources.locationId))
        .where(eq(itemSources.itemId, itemId))
        .orderBy(desc(itemSources.chance), asc(locations.name));
      const sources = sourceRows.map(({ itemId: _itemId, ...source }) => source);

      return { ...toSummary(row, sources[0]), sources, links: row.links };
    },

    async listAtLocation(locationId, userId) {
      const chances = await db
        .select({ itemId: itemSources.itemId, chance: itemSources.chance })
        .from(itemSources)
        .where(eq(itemSources.locationId, locationId));
      const chanceByItem = new Map(chances.map((row) => [row.itemId, row.chance]));
      if (chanceByItem.size === 0) return [];

      const rows = await summaryQuery(db, userId).where(
        inArray(items.id, [...chanceByItem.keys()]),
      );
      const summaries = await toSummaries(db, rows);
      return summaries
        .map((item) => ({ ...item, chance: chanceByItem.get(item.id) ?? 0 }))
        .sort((a, b) => b.chance - a.chance || a.name.localeCompare(b.name));
    },
  };
}
