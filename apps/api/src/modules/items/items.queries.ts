import type { ItemDetail, ItemSource, ItemSummary, LocationItem } from '@gct/contracts/items';
import { and, asc, desc, eq, ilike, inArray, isNull, or, sql, type SQL } from 'drizzle-orm';

import type { Database } from '../../db/client.ts';
import { items, itemSources, locations } from '../../db/schema/catalog.ts';
import { collectionEntries } from '../../db/schema/collection.ts';
import { sections } from '../../db/schema/games.ts';

const SEARCH_LIMIT = 25;

interface ItemFilters {
  type?: string | undefined;
  missing?: boolean | undefined;
}

const summaryColumns = {
  id: items.id,
  name: items.name,
  attributes: items.attributes,
  sectionSlug: sections.slug,
  sectionName: sections.name,
  sectionReleasedOn: sections.releasedOn,
  owned: sql<boolean>`${collectionEntries.itemId} is not null`,
};

/** Item rows joined with their section and the user's owned flag. */
function summaryQuery(db: Database, userId: string) {
  return db
    .select(summaryColumns)
    .from(items)
    .leftJoin(sections, eq(sections.id, items.sectionId))
    .leftJoin(
      collectionEntries,
      and(eq(collectionEntries.itemId, items.id), eq(collectionEntries.userId, userId)),
    )
    .$dynamic();
}

type SummaryRow = Awaited<ReturnType<typeof summaryQuery>>[number];

const sourceColumns = {
  itemId: itemSources.itemId,
  locationId: locations.id,
  location: locations.name,
  locationType: locations.type,
  chance: itemSources.chance,
};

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

function toSummary(row: SummaryRow, bestSource: ItemSource | undefined): ItemSummary {
  return {
    id: row.id,
    name: row.name,
    type: row.attributes.type ?? null,
    rarity: row.attributes.rarity ?? null,
    section:
      row.sectionSlug && row.sectionName
        ? { slug: row.sectionSlug, name: row.sectionName, releasedOn: row.sectionReleasedOn }
        : null,
    bestSource: bestSource ?? null,
    owned: row.owned,
  };
}

async function toSummaries(db: Database, rows: SummaryRow[]): Promise<ItemSummary[]> {
  const bestSources = await findBestSources(
    db,
    rows.map((row) => row.id),
  );
  return rows.map((row) => toSummary(row, bestSources.get(row.id)));
}

export async function listItems(
  db: Database,
  gameId: number,
  userId: string,
  filters: ItemFilters,
): Promise<ItemSummary[]> {
  const conditions: SQL[] = [eq(items.gameId, gameId)];
  if (filters.type) conditions.push(sql`${items.attributes}->>'type' = ${filters.type}`);
  if (filters.missing) conditions.push(isNull(collectionEntries.itemId));

  const rows = await summaryQuery(db, userId)
    .where(and(...conditions))
    .orderBy(asc(items.name));
  return toSummaries(db, rows);
}

/** Finds items by name. Trigram similarity also matches names with small typos. */
export async function searchItems(
  db: Database,
  gameId: number,
  userId: string,
  query: string,
): Promise<ItemSummary[]> {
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
}

export async function getItemDetail(
  db: Database,
  gameId: number,
  userId: string,
  itemId: number,
): Promise<ItemDetail | undefined> {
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

  return {
    ...toSummary(row, sources[0]),
    polarity: row.attributes.polarity ?? null,
    maxRankStats: row.attributes.maxRankStats ?? [],
    wikiUrl: row.attributes.wikiUrl ?? null,
    sources,
  };
}

export async function listItemsAtLocation(
  db: Database,
  locationId: number,
  userId: string,
): Promise<LocationItem[]> {
  const rows = await db
    .select({ ...summaryColumns, chance: itemSources.chance })
    .from(items)
    .innerJoin(itemSources, eq(itemSources.itemId, items.id))
    .leftJoin(sections, eq(sections.id, items.sectionId))
    .leftJoin(
      collectionEntries,
      and(eq(collectionEntries.itemId, items.id), eq(collectionEntries.userId, userId)),
    )
    .where(eq(itemSources.locationId, locationId))
    .orderBy(desc(itemSources.chance), asc(items.name));
  const bestSources = await findBestSources(
    db,
    rows.map((row) => row.id),
  );
  return rows.map((row) => ({ ...toSummary(row, bestSources.get(row.id)), chance: row.chance }));
}
