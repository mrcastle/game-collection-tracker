import { and, eq, inArray } from 'drizzle-orm';

import type { Database } from '../../db/client.ts';
import { items } from '../../db/schema/catalog.ts';
import { collectionEntries } from '../../db/schema/collection.ts';

export async function itemExists(db: Database, itemId: number): Promise<boolean> {
  const [item] = await db.select({ id: items.id }).from(items).where(eq(items.id, itemId));
  return item !== undefined;
}

export async function markOwned(db: Database, userId: string, itemId: number): Promise<void> {
  await db.insert(collectionEntries).values({ userId, itemId }).onConflictDoNothing();
}

export async function markMissing(db: Database, userId: string, itemId: number): Promise<void> {
  await db
    .delete(collectionEntries)
    .where(and(eq(collectionEntries.userId, userId), eq(collectionEntries.itemId, itemId)));
}

export async function clearCollection(db: Database, userId: string, gameId: number): Promise<void> {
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
}
