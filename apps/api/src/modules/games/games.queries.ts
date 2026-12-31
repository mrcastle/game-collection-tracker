import { and, count, eq, sql } from 'drizzle-orm';

import type { Database } from '../../db/client.ts';
import { items } from '../../db/schema/catalog.ts';
import { collectionEntries } from '../../db/schema/collection.ts';
import { games } from '../../db/schema/games.ts';

export async function listGames(db: Database) {
  return db.select({ slug: games.slug, name: games.name }).from(games).orderBy(games.name);
}

export async function findGameId(db: Database, slug: string): Promise<number | undefined> {
  const [game] = await db.select({ id: games.id }).from(games).where(eq(games.slug, slug));
  return game?.id;
}

export async function getGameDetail(db: Database, slug: string, userId: string) {
  const [game] = await db
    .select({
      slug: games.slug,
      name: games.name,
      itemCount: count(items.id),
      ownedCount: sql<number>`count(${collectionEntries.itemId})::int`,
    })
    .from(games)
    .leftJoin(items, eq(items.gameId, games.id))
    .leftJoin(
      collectionEntries,
      and(eq(collectionEntries.itemId, items.id), eq(collectionEntries.userId, userId)),
    )
    .where(eq(games.slug, slug))
    .groupBy(games.id);
  return game;
}
