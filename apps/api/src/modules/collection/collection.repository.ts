import { and, eq, inArray } from 'drizzle-orm';

import type { Database } from '#db/client.ts';
import { items } from '#db/schema/catalog.ts';
import { collectionEntries } from '#db/schema/collection.ts';

export interface CollectionRepository {
  itemExists: (gameId: number, itemId: number) => Promise<boolean>;
  markOwned: (userId: string, itemId: number) => Promise<void>;
  markMissing: (userId: string, itemId: number) => Promise<void>;
  /** Removes every owned mark the user has in one game. */
  clear: (userId: string, gameId: number) => Promise<void>;
}

export function createCollectionRepository(db: Database): CollectionRepository {
  return {
    async itemExists(gameId, itemId) {
      const [item] = await db
        .select({ id: items.id })
        .from(items)
        .where(and(eq(items.gameId, gameId), eq(items.id, itemId)));
      return item !== undefined;
    },

    async markOwned(userId, itemId) {
      await db.insert(collectionEntries).values({ userId, itemId }).onConflictDoNothing();
    },

    async markMissing(userId, itemId) {
      await db
        .delete(collectionEntries)
        .where(and(eq(collectionEntries.userId, userId), eq(collectionEntries.itemId, itemId)));
    },

    async clear(userId, gameId) {
      await db
        .delete(collectionEntries)
        .where(
          and(
            eq(collectionEntries.userId, userId),
            inArray(
              collectionEntries.itemId,
              db.select({ id: items.id }).from(items).where(eq(items.gameId, gameId)),
            ),
          ),
        );
    },
  };
}
