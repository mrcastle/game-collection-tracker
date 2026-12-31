import type { AttributeDefinition, GameDetail, GameSummary } from '@gct/contracts/games';
import { and, asc, count, eq, sql } from 'drizzle-orm';

import type { Database } from '#db/client.ts';
import { items } from '#db/schema/catalog.ts';
import { collectionEntries } from '#db/schema/collection.ts';
import { categories, categoryAttributes, games, locationTypes } from '#db/schema/games.ts';

export interface GameRef {
  id: number;
  slug: string;
}

export interface GamesRepository {
  list: () => Promise<GameSummary[]>;
  findBySlug: (slug: string) => Promise<GameRef | undefined>;
  getDetail: (gameId: number, userId: string) => Promise<GameDetail | undefined>;
}

export function createGamesRepository(db: Database): GamesRepository {
  async function listCategories(gameId: number, userId: string) {
    const rows = await db
      .select({
        id: categories.id,
        slug: categories.slug,
        name: categories.name,
        itemCount: count(items.id),
        ownedCount: sql<number>`count(${collectionEntries.itemId})::int`,
      })
      .from(categories)
      .leftJoin(items, eq(items.categoryId, categories.id))
      .leftJoin(
        collectionEntries,
        and(eq(collectionEntries.itemId, items.id), eq(collectionEntries.userId, userId)),
      )
      .where(eq(categories.gameId, gameId))
      .groupBy(categories.id)
      .orderBy(asc(categories.position), asc(categories.name));

    const attributeRows = await db
      .select({
        categoryId: categoryAttributes.categoryId,
        key: categoryAttributes.key,
        label: categoryAttributes.label,
        kind: categoryAttributes.kind,
        showInList: categoryAttributes.showInList,
        filterable: categoryAttributes.filterable,
      })
      .from(categoryAttributes)
      .innerJoin(categories, eq(categories.id, categoryAttributes.categoryId))
      .where(eq(categories.gameId, gameId))
      .orderBy(asc(categoryAttributes.position));

    const attributesByCategory = new Map<number, AttributeDefinition[]>();
    for (const { categoryId, ...attribute } of attributeRows) {
      const list = attributesByCategory.get(categoryId) ?? [];
      list.push(attribute);
      attributesByCategory.set(categoryId, list);
    }
    return rows.map(({ id, ...category }) => ({
      ...category,
      attributes: attributesByCategory.get(id) ?? [],
    }));
  }

  return {
    async list() {
      return db.select({ slug: games.slug, name: games.name }).from(games).orderBy(games.name);
    },

    async findBySlug(slug) {
      const [game] = await db
        .select({ id: games.id, slug: games.slug })
        .from(games)
        .where(eq(games.slug, slug));
      return game;
    },

    async getDetail(gameId, userId) {
      const [game] = await db
        .select({ slug: games.slug, name: games.name, attribution: games.attribution })
        .from(games)
        .where(eq(games.id, gameId));
      if (!game) return undefined;

      const gameCategories = await listCategories(gameId, userId);
      const types = await db
        .select({ slug: locationTypes.slug, name: locationTypes.name })
        .from(locationTypes)
        .where(eq(locationTypes.gameId, gameId))
        .orderBy(asc(locationTypes.position), asc(locationTypes.name));

      return {
        ...game,
        itemCount: gameCategories.reduce((sum, category) => sum + category.itemCount, 0),
        ownedCount: gameCategories.reduce((sum, category) => sum + category.ownedCount, 0),
        categories: gameCategories,
        locationTypes: types,
      };
    },
  };
}
