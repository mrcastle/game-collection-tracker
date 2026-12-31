import type { ListLocationsQuery, LocationSummary } from '@gct/contracts/locations';
import { and, asc, count, desc, eq, ilike, sql, type SQL } from 'drizzle-orm';

import type { Database } from '../../db/client.ts';
import { itemSources, locations } from '../../db/schema/catalog.ts';
import { collectionEntries } from '../../db/schema/collection.ts';

function summaryQuery(db: Database, userId: string) {
  return db
    .select({
      id: locations.id,
      name: locations.name,
      type: locations.type,
      itemCount: count(itemSources.itemId),
      ownedCount: sql<number>`count(${collectionEntries.itemId})::int`,
    })
    .from(locations)
    .innerJoin(itemSources, eq(itemSources.locationId, locations.id))
    .leftJoin(
      collectionEntries,
      and(eq(collectionEntries.itemId, itemSources.itemId), eq(collectionEntries.userId, userId)),
    )
    .groupBy(locations.id)
    .$dynamic();
}

export async function listLocations(
  db: Database,
  gameId: number,
  userId: string,
  filters: ListLocationsQuery,
): Promise<LocationSummary[]> {
  const conditions: SQL[] = [eq(locations.gameId, gameId)];
  if (filters.type) conditions.push(eq(locations.type, filters.type));
  if (filters.q) conditions.push(ilike(locations.name, `%${filters.q}%`));

  return summaryQuery(db, userId)
    .where(and(...conditions))
    .orderBy(desc(count(itemSources.itemId)), asc(locations.name));
}

export async function getLocationSummary(
  db: Database,
  gameId: number,
  userId: string,
  locationId: number,
): Promise<LocationSummary | undefined> {
  const [location] = await summaryQuery(db, userId).where(
    and(eq(locations.gameId, gameId), eq(locations.id, locationId)),
  );
  return location;
}
