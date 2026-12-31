import type { LocationSummary } from '@gct/contracts/locations';
import { and, asc, count, desc, eq, sql, type SQL } from 'drizzle-orm';

import type { Database } from '#db/client.ts';
import { itemSources, locations } from '#db/schema/catalog.ts';
import { collectionEntries } from '#db/schema/collection.ts';
import { locationTypes } from '#db/schema/games.ts';

export interface LocationsRepository {
  list: (gameId: number, userId: string) => Promise<LocationSummary[]>;
  get: (gameId: number, userId: string, locationId: number) => Promise<LocationSummary | undefined>;
}

/** Locations with their type and how many of their items the user owns. */
function summaryQuery(db: Database, userId: string, condition: SQL | undefined) {
  return db
    .select({
      id: locations.id,
      name: locations.name,
      type: locationTypes.slug,
      itemCount: count(itemSources.itemId),
      ownedCount: sql<number>`count(${collectionEntries.itemId})::int`,
    })
    .from(locations)
    .innerJoin(locationTypes, eq(locationTypes.id, locations.locationTypeId))
    .innerJoin(itemSources, eq(itemSources.locationId, locations.id))
    .leftJoin(
      collectionEntries,
      and(eq(collectionEntries.itemId, itemSources.itemId), eq(collectionEntries.userId, userId)),
    )
    .where(condition)
    .groupBy(locations.id, locationTypes.slug);
}

export function createLocationsRepository(db: Database): LocationsRepository {
  return {
    async list(gameId, userId) {
      return summaryQuery(db, userId, eq(locations.gameId, gameId)).orderBy(
        desc(count(itemSources.itemId)),
        asc(locations.name),
      );
    },

    async get(gameId, userId, locationId) {
      const [location] = await summaryQuery(
        db,
        userId,
        and(eq(locations.gameId, gameId), eq(locations.id, locationId)),
      );
      return location;
    },
  };
}
